#!/usr/bin/env bash
# Kiểm toàn bộ sau một vòng sửa, rồi build lại sơ đồ.
# Thoát mã 1 nếu còn lỗi/cảnh báo build-map, mô phỏng cân bằng không đạt, khối sinh tự động lệch nguồn,
# hoặc canon-lint còn cách viết cũ của một sự thật đã chốt.
# Cách dùng (từ thư mục gốc dự án): bash .claude/skills/story-review-loop/scripts/verify.sh [--no-build]
set -u
SK="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SK/../../.." || exit 1
fail=0
case "${1:-}" in ""|--no-build) ;; *) echo "Tham số lạ: $1" >&2; exit 2;; esac

# Build trước mọi phép kiểm: --check cảnh báo BUILD_STALE khi file sinh đã cũ, và canon-lint quét cả relationships/*.
if [ "${1:-}" != "--no-build" ]; then
  echo "== build đầy đủ"
  node docs/story/tools/build-map.mjs 2>&1 | grep -E "Đã ghi|lỗi"
fi

echo "== build-map --check --all"
out=$(node docs/story/tools/build-map.mjs --check --all 2>&1)
echo "$out" | grep -E "build-map:|^\[(error|warning)"
echo "$out" | grep -qE "· 0 lỗi · 0 cảnh báo" || fail=1

echo "== balance-sim"
for t in than thanh bao linh; do
  sim=$(node docs/story/tools/balance-sim.mjs --tier $t 2>&1); rc=$?; echo "$t: $(echo "$sim" | tail -1)"
  [ $rc -eq 0 ] || fail=1
done

echo "== balance-sim --check-docs"
docs=$(node docs/story/tools/balance-sim.mjs --check-docs 2>&1); rc=$?; echo "$docs" | tail -1
[ $rc -eq 0 ] || fail=1

echo "== canon-lint (bản cũ còn sót)"
node "$SK/scripts/canon-lint.mjs" || fail=1

[ $fail -eq 0 ] && echo "KẾT QUẢ: ĐẠT" || echo "KẾT QUẢ: CHƯA ĐẠT"
exit $fail
