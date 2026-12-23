#!/usr/bin/env sh
set -eu

# Chạy Cửu Tiêu Tiên Cảnh bằng Apple container CLI (macOS arm64).
# Cách dùng:
#   sh scripts/start-container.sh [up|pg|stop|down|reset|status|logs] [--no-build] [-y]

ROOT_DIR="$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
PG_NAME="${PG_NAME:-cuutieu-pg}"
SERVER_NAME="${SERVER_NAME:-cuutieu-server}"
VOLUME_NAME="${VOLUME_NAME:-cuutieu-pgdata}"
IMAGE_NAME="${IMAGE_NAME:-cuu-tieu-tien-canh:local}"

DB_NAME="${DB_NAME:-cuutieu}"
DB_USER="${DB_USER:-cuutieu}"
DB_PASS="${DB_PASS:-cuutieu_dev}"
PG_PORT="${PG_PORT:-5432}"
PORT="${PORT:-2567}"
NODE_ENV="${NODE_ENV:-development}"
AUTH_SECRET="${AUTH_SECRET:-}"

CMD="up"
CMD_SET=0
NO_BUILD=0
YES=0
LOG_TARGET="server"
LOG_FOLLOW=0

for arg in "$@"; do
  case "$arg" in
    --no-build) NO_BUILD=1 ;;
    -y|--yes) YES=1 ;;
    -f|--follow) LOG_FOLLOW=1 ;;
    -h|--help)
      sed -n '3,6p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    up|pg|stop|down|reset|status|logs)
      if [ "$CMD_SET" -eq 0 ]; then
        CMD="$arg"
        CMD_SET=1
      elif [ "$CMD" = "logs" ] && [ "$arg" = "pg" ]; then
        LOG_TARGET="pg"
      else
        echo "Tham số không hợp lệ: $arg" >&2
        exit 1
      fi
      ;;
    server)
      if [ "$CMD" = "logs" ]; then
        LOG_TARGET="server"
      else
        echo "Tham số không hợp lệ: $arg" >&2
        exit 1
      fi
      ;;
    *)
      echo "Tham số không hợp lệ: $arg" >&2
      echo "Dùng: sh scripts/start-container.sh [up|pg|stop|down|reset|status|logs [server|pg]] [--no-build] [-y]" >&2
      exit 1
      ;;
  esac
done

require_container_cli() {
  if ! command -v container >/dev/null 2>&1; then
    echo "Chưa cài Apple container CLI. Cài bằng: brew install container" >&2
    exit 1
  fi
}

ensure_system() {
  if ! container system status >/dev/null 2>&1; then
    echo "Đang khởi động Apple container..."
    container system start
  fi
}

container_state() {
  container inspect "$1" 2>/dev/null | node -e '
    let s = "";
    process.stdin.on("data", d => s += d);
    process.stdin.on("end", () => {
      try {
        const arr = JSON.parse(s);
        console.log(arr[0]?.status?.state || "");
      } catch {}
    });
  '
}

container_ip() {
  container inspect "$1" 2>/dev/null | node -e '
    let s = "";
    process.stdin.on("data", d => s += d);
    process.stdin.on("end", () => {
      try {
        const arr = JSON.parse(s);
        const ip = arr[0]?.status?.networks?.[0]?.ipv4Address || "";
        console.log(ip.split("/")[0]);
      } catch {}
    });
  '
}

image_exists() {
  container image ls 2>/dev/null | awk '{print $1":"$2}' | grep -Fx "$IMAGE_NAME" >/dev/null 2>&1
}

volume_exists() {
  container volume ls 2>/dev/null | awk 'NR>1 {print $1}' | grep -Fx "$VOLUME_NAME" >/dev/null 2>&1
}

wait_for_pg() {
  i=0
  while [ "$i" -lt 40 ]; do
    if container exec "$PG_NAME" pg_isready -U "$DB_USER" -d "$DB_NAME" >/dev/null 2>&1; then
      return 0
    fi
    i=$((i + 1))
    sleep 1
  done
  echo "Quá thời gian chờ PostgreSQL ($PG_NAME) sẵn sàng." >&2
  container logs "$PG_NAME" >&2 || true
  exit 1
}

wait_for_health() {
  i=0
  while [ "$i" -lt 40 ]; do
    if curl -sf "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
      return 0
    fi
    i=$((i + 1))
    sleep 1
  done
  echo "Quá thời gian chờ server (${PORT}/health) sẵn sàng." >&2
  container logs "$SERVER_NAME" >&2 || true
  exit 1
}

start_pg() {
  if ! volume_exists; then
    echo "Tạo volume $VOLUME_NAME..."
    container volume create "$VOLUME_NAME" >/dev/null
  fi

  state="$(container_state "$PG_NAME")"
  if [ "$state" = "running" ]; then
    echo "PostgreSQL ($PG_NAME) đang chạy."
  elif [ -n "$state" ]; then
    echo "Khởi động lại PostgreSQL ($PG_NAME)..."
    container start "$PG_NAME" >/dev/null
  else
    echo "Tạo và chạy PostgreSQL ($PG_NAME)..."
    container run -d \
      --name "$PG_NAME" \
      -e "POSTGRES_DB=${DB_NAME}" \
      -e "POSTGRES_USER=${DB_USER}" \
      -e "POSTGRES_PASSWORD=${DB_PASS}" \
      -e "PGDATA=/var/lib/postgresql/data/pgdata" \
      -v "${VOLUME_NAME}:/var/lib/postgresql/data" \
      -p "127.0.0.1:${PG_PORT}:5432" \
      postgres:17-alpine >/dev/null
  fi

  wait_for_pg
}

remove_if_exists() {
  state="$(container_state "$1")"
  if [ "$state" = "running" ]; then
    container stop "$1" >/dev/null 2>&1 || true
  fi
  if [ -n "$state" ]; then
    container rm "$1" >/dev/null 2>&1 || true
  fi
}

require_container_cli

case "$CMD" in
  pg)
    ensure_system
    start_pg
    echo "PostgreSQL sẵn sàng: postgres://${DB_USER}:${DB_PASS}@127.0.0.1:${PG_PORT}/${DB_NAME}"
    ;;
  up)
    ensure_system
    start_pg

    pg_ip="$(container_ip "$PG_NAME")"
    if [ -z "$pg_ip" ]; then
      echo "Không lấy được IP nội bộ của $PG_NAME." >&2
      exit 1
    fi

    if [ "$NO_BUILD" -eq 0 ] || ! image_exists; then
      echo "Đang build image $IMAGE_NAME..."
      (cd "$ROOT_DIR" && container build -t "$IMAGE_NAME" .)
    else
      echo "Bỏ qua build (--no-build), dùng image $IMAGE_NAME hiện có."
    fi

    remove_if_exists "$SERVER_NAME"

    echo "Đang chạy server ($SERVER_NAME) kết nối tới PostgreSQL ${pg_ip}:5432..."
    if [ "$NODE_ENV" = "production" ] && [ "${#AUTH_SECRET}" -lt 32 ]; then
      echo "Lỗi: NODE_ENV=production yêu cầu AUTH_SECRET tối thiểu 32 ký tự." >&2
      exit 1
    fi
    container run -d \
      --name "$SERVER_NAME" \
      -e "NODE_ENV=${NODE_ENV}" \
      -e "AUTH_SECRET=${AUTH_SECRET}" \
      -e "PORT=${PORT}" \
      -e "DATABASE_URL=postgres://${DB_USER}:${DB_PASS}@${pg_ip}:5432/${DB_NAME}" \
      -p "127.0.0.1:${PORT}:${PORT}" \
      "$IMAGE_NAME" >/dev/null

    wait_for_health
    echo "Sẵn sàng! Mở http://localhost:${PORT}"
    echo "Xem log: sh scripts/start-container.sh logs -f"
    ;;
  stop)
    ensure_system
    for name in "$SERVER_NAME" "$PG_NAME"; do
      if [ "$(container_state "$name")" = "running" ]; then
        echo "Dừng $name..."
        container stop "$name" >/dev/null
      fi
    done
    ;;
  down)
    ensure_system
    remove_if_exists "$SERVER_NAME"
    remove_if_exists "$PG_NAME"
    echo "Đã dừng và xóa container (giữ nguyên volume $VOLUME_NAME)."
    ;;
  reset)
    if [ "$YES" -eq 0 ]; then
      printf "Xóa cả container và dữ liệu database (%s)? [y/N] " "$VOLUME_NAME"
      read -r ans
      case "$ans" in
        y|Y|yes|YES) ;;
        *) echo "Đã hủy."; exit 0 ;;
      esac
    fi
    ensure_system
    remove_if_exists "$SERVER_NAME"
    remove_if_exists "$PG_NAME"
    if volume_exists; then
      container volume rm "$VOLUME_NAME" >/dev/null
    fi
    echo "Đã xóa container và volume $VOLUME_NAME."
    ;;
  status)
    ensure_system
    container ls -a
    if curl -sf "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
      echo "Health: OK (http://127.0.0.1:${PORT}/health)"
    else
      echo "Health: chưa phản hồi (cổng ${PORT})"
    fi
    ;;
  logs)
    ensure_system
    target="$SERVER_NAME"
    if [ "$LOG_TARGET" = "pg" ]; then
      target="$PG_NAME"
    fi
    if [ "$LOG_FOLLOW" -eq 1 ]; then
      exec container logs -f "$target"
    else
      exec container logs "$target"
    fi
    ;;
esac
