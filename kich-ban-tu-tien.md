# Kịch Bản Game Web: Phong Thần Chi Khởi

## 1. Tổng Quan Thế Giới
* **Thể loại:** Hành động / Tu tiên 3D trên nền Web (Three.js).
* **Bối cảnh:** Lấy cảm hứng từ *Phong Thần Diễn Nghĩa*. Thiên địa đảo điên, **Bảng Phong Thần** vừa khai mở trở lại. Linh mạch khắp nhân gian đột ngột suy kiệt, các đại tông môn mở sơn môn thu nạp đệ tử, còn yêu tộc ở Vạn Linh Cốc rơi vào cơn loạn lạc.
* **Bí mật xuyên suốt:** **Bảng Phong Thần thực chất đang tự hấp thụ linh khí thiên địa để tái lập thần vị.** Mọi thần tích và cuộc chiến giữa người với yêu đều bị một ý chí ẩn sau Đài Phong Thần âm thầm thúc đẩy để thu gom linh lực lẫn tinh hồn của cả hai giới.
  * **Nhân Tu** được các trưởng môn dạy rằng yêu quái là thủ phạm phá hoại linh mạch.
  * **Yêu Tu** tận mắt chứng kiến đạo sĩ tiến vào lãnh địa, vây bắt đồng loại.
  * Cả hai dần tìm thấy cùng một **ấn ký kim sắc** ở đáy các linh mạch khô cạn và nhận ra kẻ thù thực sự không đứng ở phía đối diện.
* **Mục tiêu người chơi:** Chọn con đường **Nhân Tu** hoặc **Yêu Tu** trước Đài Phong Thần. Phàm nhân bước vào một trong bốn đại phái để tìm nguyên nhân quê nhà khô kiệt và thu phục linh thú. Yêu tinh chọn huyết mạch, tu luyện hóa hình để bảo vệ quê hương. Hoàn thành một tuyến sẽ mở ra nửa còn lại của sự thật, khuyến khích người chơi trải nghiệm cả hai phía.

---

## 2. Nhân Tu – Bốn Đại Môn Phái

### Biến Cố Mở Đầu
Đêm **Bảng Phong Thần** khai mở, linh mạch ở ngôi làng dưới chân núi bất ngờ tắt lịm: giếng nước cạn trơ đáy, cây cối héo úa trong một đêm, còn màn sương yêu khí tràn về bao phủ rừng già. Sáng hôm sau, sứ giả bốn đại tông môn giáng xuống phát *Chiêu Đồ Lệnh*: *"Yêu ma trỗi dậy, cướp mất linh mạch. Ai đủ duyên căn, hãy lên núi học đạo cứu nhân gian."*

Mang theo mảnh đá nứt lấy từ giếng cạn quê nhà — bên trên hằn một vết **ấn kim sắc mờ ảo** không giống vết vuốt yêu thú — người chơi bước qua sơn môn và chọn một trong bốn con đường:

| Môn Phái | Vai Trò & Vũ Khí | Trận Pháp Đặc Trưng (`Q`) | Yêu Quái Thu Phục (Thú Cưỡi) | Hiệu Ứng Khi Cưỡi (`R`) |
| :--- | :--- | :--- | :--- | :--- |
| **Kiếm Tông** | Cận chiến / Ngự kiếm. Tốc độ cao, sát thương đơn mục tiêu mạnh. | **Vạn Kiếm Quy Tông Trận:** Vòng xanh dương phát sáng, phóng phi kiếm tấn công kẻ địch bên trong. | **Thanh Phong Hổ** | Tăng mạnh tốc độ di chuyển và khả năng lướt nhanh. |
| **Cung Thần Điện** | Xạ thủ tầm xa. Bắn tên linh lực, giữ khoảng cách an toàn. | **Lạc Nhật Tiễn Trận:** Vòng đỏ cam trên đất, tăng tốc độ bắn và làm chậm kẻ địch bước vào. | **Kim Sí Điểu** | Bay là là trên mặt đất, giảm ảnh hưởng của vật cản địa hình. |
| **Pháp Tông** | Pháp sư Ngũ Hành. Sát thương diện rộng, hồi linh khí nhanh. | **Bát Quái Ngũ Hành Trận:** Đồ hình Bát Quái tím, gây sát thương liên tục và giúp tọa thiền tụ khí nhanh hơn khi đứng trong vùng. | **Băng Hỏa Kỳ Lân** | Tăng lượng máu tối đa, giáp và khả năng kháng sát thương. |
| **Phù Chú Các** | Đạo sĩ khống chế. Dùng bùa chú hỗ trợ và trói chân mục tiêu. | **Thiên Can Địa Chi Trận:** Vòng vàng rực với bùa chú xoay quanh, gây choáng hoặc giữ chân yêu quái trong vùng. | **Cửu Vĩ Hồ** | Tăng hiệu quả khống chế và mở rộng phạm vi hút linh khí. |

---

## 3. Hệ Thống Cảnh Giới & Vòng Lặp Tu Vi

Cả hai tuyến đều dùng **Tu Vi tích lũy** (không bị trừ về 0 sau khi đột phá) với **5 chặng đồng nhất**, trong đó **1.000 Tu Vi** là ngưỡng viên mãn để mở cổng Đài Phong Thần ở chương đầu (*Phong Thần Chi Khởi*). Phần Tu Vi vượt quá 1.000 (nếu tiếp tục chơi) sẽ dành cho các cảnh giới cao hơn ở chương tiếp theo (như Nguyên Anh / Yêu Hoàng).

| Mốc Tu Vi | Nhân Tu (Cảnh Giới) | Hoạt Động Chính (Nhân Tu) | Yêu Tu (Cảnh Giới) | Hoạt Động Chính (Yêu Tu) |
| :--- | :--- | :--- | :--- | :--- |
| **0 – 100** | **Phàm Nhân** | Bái sư, làm quen vũ khí, tụ khí lên Luyện Khí | **Khai Linh** | Tỉnh giấc bên hồ, sinh tồn, hấp thụ linh khí |
| **100 – 250** | **Luyện Khí Kỳ** | Học trận pháp `Q`, xuống núi trừ tà, thu thập manh mối đầu tiên | **Tụ Yêu Khí** | Thức tỉnh yêu thuật `Q`, bảo vệ đồng tộc khỏi tà linh |
| **250 – 500** | **Trúc Cơ Kỳ** | Thu phục linh thú, điều tra linh mạch bị rút cạn | **Hóa Hình** | Đối mặt bóng nước, hợp hồn `F`, mở khóa đổi dạng `R` |
| **500 – 1.000** | **Kim Đan Kỳ** | Khám phá bí mật tông môn & nguồn gốc ấn ký kim sắc | **Kết Yêu Đan** | Thức tỉnh huyết mạch, lần theo vết hút linh khí từ Đài Phong Thần |
| **1.000** | **Viên Mãn – Độ Kiếp** | Vượt 3 đợt Thiên Kiếp theo cơ chế riêng từng phái | **Viên Mãn – Độ Kiếp** | Vượt 3 đợt Thiên Kiếp theo cơ chế riêng từng huyết mạch |

### Nguồn Tích Lũy Tu Vi (Tránh Đứng Yên Giữ `E`)
Người chơi vẫn có thể giữ `E` để tọa thiền / hấp thụ tinh hoa nhật nguyệt, nhưng chỉ nên xem đó là nguồn bổ sung ổn định. Tốc độ tiến cấp chính đến từ việc chủ động hành động:
* **Nhặt Linh Thạch:** Nguồn linh khí cơ bản quanh sân tông môn và bờ hồ Vạn Linh Cốc.
* **Chiến đấu & Thí luyện:** Hạ tà linh, đẩy lùi yêu khí, thu phục linh thú hoặc hợp hồn cho lượng Tu Vi lớn.
* **Điều tra & Khám phá:** Kích hoạt bia đá cổ, kiểm tra điểm linh mạch khô cạn, thu thập mảnh ký ức huyết mạch.

---

## 4. Tiến Trình Nhân Tu (5 Giai Đoạn)

### Giai Đoạn 1: Nhập Môn (0 Tu Vi)
* **Tình huống:** Người chơi đứng trước giao diện mở đầu với hình ảnh Đài Phong Thần mờ ảo và 4 bia đá đại diện cho 4 phái, cầm mảnh đá nứt mang ấn kim sắc từ quê nhà.
* **Hành động:** Chọn 1 trong 4 phái (**Kiếm Tông**, **Cung Thần Điện**, **Pháp Tông**, **Phù Chú Các**).
* **Kết quả:** Nhân vật xuất hiện ở sân chính Tông Môn, nhận vũ khí khởi đầu, chỉ số nội tại và lời dặn của trưởng môn: *"Đạt Luyện Khí rồi xuống núi diệt trừ yêu khí, giữ lấy linh mạch."*

### Giai Đoạn 2: Tu Luyện & Khai Mở Trận Pháp (0 – 100 Tu Vi)
* **Nhiệm vụ:** Đạt **100 Tu Vi** và đột phá lên **Luyện Khí Kỳ**.
* **Cách thực hiện:** Di chuyển quanh sân Tông Môn nhặt **Linh Thạch**, tập đòn đánh cơ bản lên hình nhân gỗ và giữ `E` để **Tọa Thiền** tụ khí.
* **Kết quả:** Bấm **Đột Phá** để mở khóa kỹ năng đặc trưng: **Bày Trận Pháp (`Q`)**.

### Giai Đoạn 3: Xuống Núi Trừ Tà (100 – 250 Tu Vi)
* **Nhiệm vụ:** Thử nghiệm Trận Pháp `Q`, đạt **250 Tu Vi** để lên **Trúc Cơ Kỳ**.
* **Cảnh mở:** Vừa qua sơn môn, người chơi nhìn thấy Đài Phong Thần lơ lửng giữa tầng mây phía bắc, sáng rực trong khi cỏ cây dưới chân núi héo úa.
* **Tình huống:** Rìa núi xuất hiện các đợt **Tà Linh vô chủ** (sinh ra từ linh khí bị vẩn đục, không phải yêu thú có trí tuệ). Một bia tuần sơn vỡ vụn nằm gần đó, hằn cùng **ấn ký kim sắc** như mảnh đá quê nhà.
* **Cách thực hiện:**
  * Dụ Tà Linh vào Trận Pháp `Q` để tiêu diệt và thu hoạch Tu Vi.
  * Kiểm tra bia tuần sơn để mở manh mối đầu tiên: *linh khí đang chảy ngược lên trời, không phải chảy vào hang yêu.*
* **Kết quả:** Đạt 250 Tu Vi, đột phá lên **Trúc Cơ Kỳ**. Trưởng môn lập tức truyền âm triệu tập: một linh thú cổ đại vừa nổi loạn ở rìa linh mạch.

### Giai Đoạn 4: Thí Luyện Thu Phục & Bí Mật Tông Môn (250 – 1.000 Tu Vi)
* **Nửa đầu – Thu phục linh thú (250 – 500 Tu Vi):**
  * Di chuyển đến rìa bản đồ nơi linh thú của phái mình đang gào thét giữ mạch đá.
  * Tấn công và dụ linh thú vào **Trận Pháp (`Q`)** để bào máu và khống chế.
  * Khi máu linh thú **dưới 30%**, nhấn `F` thi triển **Thu Phục Ấn**.
  * **Xử lý nếu đánh chết thú:** Nếu lỡ hạ gục linh thú trước khi thu phục, tinh hồn của nó không tan biến mà quay về **Bia Tái Luyện** ở rìa khu vực. Người chơi tương tác với bia để triệu hồi lại thí luyện.
  * **Kết quả:** Linh thú quy thuận thành **Thú Cưỡi** kiêm **Chiến Hữu** (`R` để cưỡi hoặc cho xuống trận). Sau khi quy thuận, linh thú không tấn công người chơi nữa mà dẫn đường đến một **Mạch Đá Cạn** gần đó, gặp Tà Linh dọc đường thì tự xông vào đánh giúp.
* **Linh thú trợ chiến (mở khóa ngay sau khi thu phục):**
  * **Không cưỡi:** Linh thú chạy theo người chơi, tự vồ kẻ địch gần đó và tự thi triển chiêu thường mỗi khi hồi xong. Tà Linh không nhắm vào linh thú, linh thú không có thanh máu.
  * **Đang cưỡi:** Linh thú ngừng tự đánh, đổi lại người chơi nhận nội tại Thú Cưỡi của phái.
  * **Chiêu mệnh lệnh (`C`):** Người chơi trỏ vị trí và tốn 30 linh lực để linh thú tung chiêu lớn, hồi chiêu 13 giây. Dùng được cả khi cưỡi lẫn không cưỡi, chỉ dùng ngoài sơn môn.
  * Sát thương linh thú tính theo công lực của chủ, nên tự mạnh lên theo cảnh giới. Kẻ địch bị linh thú hạ vẫn cho Tu Vi đầy đủ.

  | Linh Thú | Đòn thường (tự động) | Chiêu thường (tự động) | Chiêu mệnh lệnh (`C`) |
  | :--- | :--- | :--- | :--- |
  | **Băng Hỏa Kỳ Lân** (Pháp Tông) | Vuốt băng | **Băng Tức:** phun 6 luồng băng hình quạt, làm chậm 2 giây. | **Liệt Hỏa Thiên Giáng:** 6 quả cầu lửa giáng xuống vùng trỏ, gây sát thương lớn và thiêu đốt. |
  | **Cửu Vĩ Hồ** (Phù Chú Các) | Vuốt hồ ly | **Hồ Hỏa:** phóng 5 đốm lửa tự tìm mục tiêu, thiêu đốt. | **Cửu Vĩ Mê Hồn:** mê hoặc vùng rộng, gây sát thương và làm choáng 2,2 giây (tinh anh chịu một nửa). |

  * *Kiếm Tông và Cung Thần Điện sẽ có bộ chiêu riêng khi hai phái được khai mở.*
* **Nửa sau – Khám phá bí mật tông môn (500 – 1.000 Tu Vi):**
  * Người chơi đột phá **Kim Đan Kỳ**, mang theo linh thú điều tra 3 **Điểm Linh Mạch Khô Cạn** ở rìa núi. Chạm vào ấn ký ở mỗi điểm sẽ gọi ra một **Ảnh Vệ Phong Thần**, mỗi lần một mạnh hơn. Hạ được nó thì linh thú bịt mạch và lộ ra một mảnh tàn bia.
  * **Ai giữ mạch khi linh thú đi theo người chơi?** Một trong ba điểm chính là bãi đá thí luyện. Từ ngày linh thú bị dắt đi, vết nứt ở đó há rộng gấp đôi: người chơi nhận ra chính mình đã góp phần vào tai họa. Linh thú để lại một nửa tinh hồn để bịt mạch.
  * Đủ ba mảnh tàn bia thì mở được **Mật Thất** ở chính điện, nơi cất **Minh Ước Tứ Tông**: bốn tông nhận mỗi bên một thần vị để giữ kín chuyện và đổ tội cho yêu tộc. Trưởng môn thừa nhận, không cản người chơi nữa.
  * Từ các mảnh tàn bia và ký ức của linh thú, sự thật hé lộ: *những yêu thú bị cho là "phá hoại" thực chất đang cố bịt lại vết rò rỉ linh khí. Chính ấn ký của Bảng Phong Thần mới là thứ hút cạn sơn hà, còn các đại tông môn vì muốn tranh thần vị nên đã giữ im lặng và đẩy lỗi sang yêu tộc.*
  * Chưa biết sự thật trong mật thất thì Tu Vi dừng ở 999; biết rồi mới viên mãn được **1.000 Tu Vi**.

### Giai Đoạn 5: Độ Kiếp Phong Thần (1.000 Tu Vi)
* **Điều kiện kích hoạt:** Đã sở hữu Thú Cưỡi và đạt **1.000 Tu Vi (Kim Đan viên mãn)**.
* **Tình huống:** **Đài Phong Thần** vốn lơ lửng trên tầng mây phía bắc nay hạ xuống trung tâm bản đồ, rực sáng kim sắc, kéo từng dải linh khí từ cả nhân gian lẫn Vạn Linh Cốc tụ về đỉnh đài.
* **Diễn biến mỗi đợt (Thanh Lôi, Tử Lôi, Xích Lôi):** 17 giây mưa sét phải né, rồi **Thiên Phạt** phủ kín đài, không thể né mà phải hóa giải bằng trận pháp. Không hóa giải thì mất 60% máu tối đa. Ngã xuống thì về sơn môn và được thử lại, không mất Tu Vi.
* **Cơ chế vượt 3 đợt Thiên Kiếp theo từng môn phái:**
  * **Kiếm Tông:** Ngự kiếm lướt nhanh rời vùng cảnh báo, đặt *Vạn Kiếm Quy Tông Trận* để phi kiếm chém tan cột lôi trước khi nổ.
  * **Cung Thần Điện:** Bắn vỡ các **lôi cầu** đang hạ xuống trên không; đặt *Lạc Nhật Tiễn Trận* để tăng tốc bắn và làm chậm tốc độ rơi của lôi.
  * **Pháp Tông:** Đứng trong *Bát Quái Ngũ Hành Trận* để **chuyển hóa tia sét giáng vào trận thành linh lực hộ thể**, thay vì chỉ chạy né.
  * **Phù Chú Các:** Kích hoạt *Thiên Can Địa Chi Trận* đúng nhịp để dựng **kết giới hộ thân** chặn đòn sát thương diện rộng và làm chậm sét đánh tiếp theo. Bày trận trong 1,8 giây cuối thì chặn trọn, sớm hơn chỉ đỡ được một nửa.
* **Kết thúc:** Vượt qua 3 đợt lôi kiếp, người chơi đối diện trực tiếp với Bảng Phong Thần và đưa ra quyết định:
  * **Khắc Danh:** Chấp nhận thần vị, màn hình hiện: *"Bảng Phong Thần khắc danh: [Tên Nhân Vật] – Đệ tử [Tên Môn Phái]"*, nhưng ánh kim sắc lại tiếp tục rút cạn một tia linh khí.
  * **Phản Khắc (Mở rộng sự thật):** Dùng ấn linh thú và mảnh đá quê nhà khắc ngược lại lên bảng để trả linh khí về linh mạch, mở ra lời dẫn sang tuyến **Yêu Tu** để xem câu chuyện ở phía bên kia. Ấn thu phục cũng vỡ, linh thú được tự do nhưng chọn ở lại.
  * Chọn xong có thể độ kiếp lại để xem kết thúc còn lại.

---

## 5. Yêu Tu – Vạn Linh Cốc

Đêm **Bảng Phong Thần** khai mở, trăng vỡ thành ngàn mảnh trên mặt hồ Vạn Linh Cốc. Bạn cúi xuống uống nước trong nguyên hình của huyết mạch đã chọn. Bóng người dưới hồ ngẩng lên, giọng vọng ra từ đáy nước:

* **Hồ Ly:** *“Nếu có được hình người, ngươi còn nhớ đường về hang chứ?”*
* **Bạch Xà:** *“Nếu thoát khỏi lớp vảy lạnh này, ngươi còn nhận ra hơi ấm bùn sâu bên suối?”*
* **Lang Yêu:** *“Nếu bước đi bằng hai chân, ngươi còn nghe thấy tiếng tru gọi đàn giữa đêm sương?”*

Khi chọn **Yêu Tu**, bạn chọn một trong ba huyết mạch. Mỗi huyết mạch quyết định đòn đánh, yêu thuật, cơ chế vượt kiếp và kết thúc riêng.

| Huyết Mạch | Đòn Đánh (Chuột Trái) | Yêu Thuật (`Q`) | Sở Trường Khi Về Nguyên Hình (`R`) | Cơ Chế Vượt Thiên Kiếp |
| :--- | :--- | :--- | :--- | :--- |
| **Hồ Ly** | Phóng hồ hỏa từ xa | **Kính Hoa Thủy Nguyệt:** tạo ảo ảnh tại chỗ để dụ địch. | Lướt xuyên qua kẻ địch, để lại đốm lửa thiêu đốt kẻ bám đuôi. | Đặt **ảo ảnh** đánh lạc hướng mục tiêu sét đánh rồi lướt thoát khỏi vùng nổ. |
| **Bạch Xà** | Phun nọc độc | **Bạch Xà Triền Thân:** gọi bóng rắn quấn chân mục tiêu. | Trườn qua khe đá, tìm đường vòng ra sau lưng địch. | Trườn linh hoạt qua khe hở giữa các vòng sét, dùng **bóng rắn** trói chậm lôi cầu đang tụ. |
| **Lang Yêu** | Vồ và cào bằng vuốt | **Nguyệt Dạ Lang Hào:** gọi sói bóng cùng tấn công mục tiêu. | Tăng tốc khi lần theo dấu chân kẻ địch bị thương. | Triệu hồi **sói bóng** chạy tản ra xung quanh để phân tán mục tiêu lôi kiếp. |

### Năm Giai Đoạn Tu Luyện

1. **Khai Linh (0 – 100 Tu Vi)** – Nhặt Linh Thạch bên hồ, né tránh tà khí rò rỉ và giữ `E` để hấp thụ tinh hoa nhật nguyệt. Đủ 100 Tu Vi, bấm **Đột Phá**.
   * *Hồ Ly:* Khởi đầu với **1 đuôi**.
   * *Bạch Xà:* Mang lớp vảy trắng mỏng, lần theo mạch suối ngầm ấm.
   * *Lang Yêu:* Chú sói non gác cửa hẻm núi cùng đàn sói già.
2. **Tụ Yêu Khí (100 – 250 Tu Vi)** – Mở khóa yêu thuật `Q`. Tà linh tràn vào phá cửa hang, còn bóng đạo sĩ thấp thoáng ở bìa rừng.
   * *Hồ Ly:* Mọc **đuôi thứ 2**, dùng ảo ảnh dụ tà linh rời cửa hang để đàn cáo con chạy thoát.
   * *Bạch Xà:* Trói tà linh trên bãi đá để ổ trứng rắn bên bờ suối nở an toàn.
   * *Lang Yêu:* Gọi sói bóng chặn đường truy đuổi, mở lối cho sói non và đàn rút lên vách đá.
   * *Manh mối chung:* Trên thân xác tà linh rơi ra mảnh **ấn ký kim sắc** — cùng thứ đang hút cạn mặt hồ mỗi đêm trăng tròn.
3. **Hóa Hình (250 – 500 Tu Vi)** – Bóng dưới hồ mang khuôn mặt người chơi và bắt đầu hút ngược linh mạch Vạn Linh Cốc.
   * Đánh cho bóng còn **dưới 30% máu** rồi nhấn `F` để thu hồi phần hồn thất lạc. Nếu lỡ đánh tan bóng, soi mình xuống mặt hồ để thử lại.
   * Sau khi hợp hồn, nhấn `R` để chuyển đổi giữa **hình người** và **nguyên hình**. Hình người có thể bước qua kết giới để tiến về Đài Phong Thần.
   * *Hồ Ly:* Mọc **đuôi thứ 3**, linh hỏa chuyển sắc xanh bạc.
4. **Kết Yêu Đan – Thức Tỉnh Huyết Mạch (500 – 1.000 Tu Vi)** – Trước khi lên đài, người chơi đi tìm 3 **Mảnh Ký Ức Cổ Mạch** quanh Vạn Linh Cốc và đánh bại **Kẻ Thu Hoạch Ấn Ký** (tiền tiêu bị thao túng bởi Bảng Phong Thần).
   * Mỗi mảnh ký ức hé lộ sự thật: *bóng dưới hồ không tự sinh ra ác ý; chính Bảng Phong Thần đã soi chiếu nỗi sợ hóa người của yêu tộc để tách hồn, biến yêu tu thành vật dẫn linh lực.*
   * **Quá trình thức tỉnh đuôi của Hồ Ly:** Từ **3 đuôi** lần lượt giải phong **đuôi 4 → 6** qua 3 mảnh ký ức (cùng cảm giác sức mạnh tăng rõ rệt khi chiến đấu), sẵn sàng khai mở trọn vẹn **9 đuôi** lúc viên mãn. Bạch Xà lột xác hiện **lân giáp ngọc**, còn Lang Yêu bộc phát **vòng trăng bạc** trên bờm.
5. **Độ Kiếp Phong Thần (1.000 Tu Vi)** – Dùng hình người bước qua kết giới lên Đài Phong Thần và kích hoạt Độ Kiếp. Qua kết giới, người chơi có thể về lại nguyên hình để vận dụng **cơ chế vượt 3 đợt Thiên Kiếp riêng của huyết mạch**. Vượt qua cả 3 đợt, người chơi đối diện lựa chọn **Khắc Danh** (*“[Tên Nhân Vật] – Yêu Tiên tộc [Huyết Mạch]”*) hoặc **Phản Khắc** để giải phóng linh mạch Vạn Linh Cốc.

### Đoạn Kết Riêng Của Từng Huyết Mạch
* **Hồ Ly:** Bên hồ, đàn cáo con nhận ra tiếng chân quen thuộc, ùa ra đón. Ba đuôi cuối cùng hòa vào ánh trăng — trong bóng nước, **chín chiếc đuôi** xòe rộng trọn vẹn. Hồ Ly khẽ đáp: *“Ta vẫn nhớ đường về.”*
* **Bạch Xà:** Trở về bên suối cũ giữa đêm sương, lớp vảy ngọc phản chiếu ánh nước ấm áp. Bầy rắn con men theo vết trườn quấn lấy cổ tay hình người của nó. Bạch Xà khẽ cười, cuộn mình xuống bùn sâu: *“Ấm hơn cả mây trời trên kia.”*
* **Lang Yêu:** Đứng trên mỏm đá cao nơi nhìn xuống cả Vạn Linh Cốc, bóng trăng tròn soi rõ hình dáng hai chân vững chãi. Lang Yêu hóa lại nguyên hình, cất một tiếng tru dài — từ sâu trong thung lũng, cả đàn sói đồng thanh đáp lại: *“Tiếng gọi chưa bao giờ lạc.”*

> **Lưu ý thế giới:** **Cửu Vĩ Hồ** trong thử thách của Phù Chú Các là một cá thể riêng. **Thu Phục Ấn (`F`)** của Nhân Tu không có tác dụng lên người chơi Yêu Tu.

---

## 6. Sơ Đồ Điều Khiển Cơ Bản
* `W`, `A`, `S`, `D` (hoặc các phím mũi tên): Di chuyển.
* `E` (giữ): Tọa thiền tụ linh khí (Nhân Tu) hoặc hấp thụ tinh hoa nhật nguyệt (Yêu Tu).
* `Q`: Bày trận pháp môn phái (Nhân Tu) hoặc thi triển yêu thuật huyết mạch (Yêu Tu).
* `F`: Thu phục yêu quái (Nhân Tu) hoặc hợp hồn (Yêu Tu) khi mục tiêu thí luyện còn **dưới 30% máu**; đồng thời dùng để tương tác với **Bia Tái Luyện** hoặc **Bia Đá / Điểm Linh Mạch**.
* `R`: Lên xuống thú cưỡi (Nhân Tu) hoặc chuyển đổi giữa hình người và nguyên hình sau khi hợp hồn (Yêu Tu).
* `C`: Ra lệnh linh thú tung chiêu lớn tại vị trí trỏ (Nhân Tu, sau khi thu phục).
* `B`: Đột phá khi đủ Tu Vi.
* **Chuột trái:** Tấn công cơ bản theo môn phái hoặc huyết mạch.
* **Chuột phải (kéo):** Xoay góc nhìn. **Lăn chuột:** Phóng to, thu nhỏ.
* `M`: Bật tắt âm thanh. `Esc`: Tạm dừng.

---

## 7. Trạng Thái Bản Dựng & Quy Ước Kỹ Thuật
Bản chơi chính là [index.html](./index.html) với mã nguồn trong `game/`. Hai file [main.js](./main.js) và [prototype-3d.html](./prototype-3d.html) là bản thử cũ, không còn dùng.

| Nội dung kịch bản | Trạng thái |
| :--- | :--- |
| Nhân Tu, trọn 5 giai đoạn và hai kết thúc | Chơi được |
| Pháp Tông, Phù Chú Các | Chơi được |
| Kiếm Tông, Cung Thần Điện | Chưa làm |
| Toàn bộ tuyến Yêu Tu | Chưa làm |

* **Cảnh giới, Tu Vi, cân bằng:** chỉnh trong `game/data.js`. Tu Vi tích lũy, không trừ khi đột phá. Tọa thiền 8 Tu Vi/giây và cạn dần theo linh khí quanh thân.
* **Hình ảnh:** sửa `game/view3d.js` hoặc `game/3d/*` xong phải chạy `npm run build`. Luật chơi kiểm tra bằng `npm test`.

### Định Hướng Hình Ảnh Tu Tiên
* **Đài Phong Thần luôn hiện diện:** lơ lửng trên tầng mây phía bắc, thấy được từ màn chọn phái và rìa núi. Camera ngẩng lên nhìn đài ở những đoạn thoại nhắc tới nó.
* **Hình ảnh kể chuyện:** trước khi đọc bia tuần sơn chỉ thấy đài rực sáng; đọc xong mới nhìn ra dòng linh khí bị hút từ mạch đất lên Bảng Phong Thần.
* **Tương phản:** trên trời là tiên cảnh (đảo bay, thác nước, tiên hạc), dưới đất là cỏ úa, cây khô, mạch nứt.
* **Sắc vàng kim** chỉ dành cho Bảng Phong Thần, ấn ký và thứ liên quan tới thần vị.
