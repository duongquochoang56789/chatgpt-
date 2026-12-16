export const days = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật']
export const times = ['08:00', '13:00', '17:30', '21:30']
export const locations = {
  cafe: 'Café Komorebi',
  train: 'Ga Sakuragi',
  campus: 'Đại học Seiran',
  river: 'Bờ sông Meguro',
  night: 'Tin nhắn riêng',
}
export const dates = ['Thứ Bảy · 16:00', 'Thứ Bảy · 19:00', 'Chủ nhật · 16:00', 'Chủ nhật · 19:00']
export const outings = ['Đi dạo ven sông', 'Xem triển lãm ảnh', 'Hát karaoke', 'Ăn đồ nướng']
export const when = (i) => days[Math.floor(i / 4)] + ' · ' + times[i % 4]
export const dateOpen = (i, date) => i < [22, 23, 26, 27][date]
export const expressionList = [
  'neutral',
  'slight_blush',
  'annoyed',
  'guarded',
  'amused',
  'tired',
  'warm_smile',
]

// Every encounter has a small, legible problem. Only some lend themselves to help.
function moment(place, energy, busy, line, cue, detail, topic, answer, favor = '') {
  return { place, energy, busy, line, cue, detail, topic, answer, favor }
}
const week = [
  moment(
    'cafe',
    56,
    true,
    'Chào buổi sáng. Vẫn là một ly latte ít đường như mọi hôm nhỉ?',
    'Hana khẽ nghiêng đầu, tay vẫn thoăn thoắt xếp những chiếc tách.',
    'Hàng khách đã dài đến cửa. Bên khuỷu tay Hana là một chồng khay sắp đổ.',
    /latte|it duong|nhu (cu|moi)|dung (roi|vay)|van the|yes|usual|nhu hom|nhu thuong|uhm|^u\b/,
    'Tớ nhớ đúng rồi. Cậu chờ bên cửa sổ nhé, có ngay đây.',
    'Đỡ chồng khay',
  ),
  moment(
    'campus',
    68,
    false,
    'Cậu cũng học ở Seiran à? Tớ cứ tưởng chỉ gặp cậu ở quán.',
    'Cô khép cuốn sổ, để lộ một góc ảnh đen trắng.',
    'Tấm ảnh chụp sân ga vắng. Mép dưới có một dòng chữ nhỏ “Cuộn phim đầu tiên”.',
    /seiran|dai hoc|khoa|hoc|lop|anh|phim|film|photo|campus/,
    'Tớ học năm ba. Còn tấm này… tớ tự tráng phim đấy, hơi xước một chút.',
  ),
  moment(
    'river',
    30,
    false,
    'Tớ hay đi đường vòng qua đây. Hôm nay hơi đuối một chút.',
    'Cô thở ra thật chậm, mắt dõi theo mặt nước.',
    'Cô tắt tiếng điện thoại và đi chậm lại. Có lẽ cô muốn nghe tiếng nước một mình.',
    /duong vong|nghi|met|im lang|yen tinh|song|nuoc|rest|quiet/,
    'Ừ, đi chậm một lúc là ổn. Cảm ơn cậu đã hiểu.',
  ),
  moment(
    'night',
    78,
    false,
    'Tớ vừa lấy ảnh về. Cậu có muốn xem một tấm không?',
    'Một bức ảnh mờ hạt hiện lên, rồi dấu ba chấm lại nhấp nháy.',
    'Trong ảnh là một đoàn tàu nhỏ lọt thỏm giữa những tán hoa anh đào.',
    /xem|ga tau|tau|hoa|anh|phim|muon|photo|train|yes|film/,
    'Tớ thích chụp ảnh phim. Cứ phải chờ mới biết mình giữ lại được gì.',
  ),
  moment(
    'train',
    48,
    true,
    'Chuyến này đến sớm quá! Cậu có thấy thẻ tàu của tớ đâu không?',
    'Hana cuống quýt lục túi áo.',
    'Một góc thẻ màu xanh lấp ló ngay dưới chân ghế.',
    /the|duoi|ghe|xanh|pass|bench/,
    'A, dưới ghế thật! May mà có cậu.',
    'Nhặt thẻ tàu',
  ),
  moment(
    'cafe',
    55,
    true,
    'Hôm nay bạn cùng ca xin nghỉ. Chắc tớ phải ăn trưa muộn rồi.',
    'Chuông cửa lại reo. Cô liếc về phía quầy thu ngân.',
    'Cả quầy chỉ còn mình Hana. Khách tự trả cốc ở đầu kia.',
    /tra coc|tu don|an trua|com|ban|tu lay|lunch|cup/,
    'Ừ, chỉ cần cậu để cốc về đúng chỗ là tớ đỡ phải chạy rồi.',
    'Trả cốc giúp cô',
  ),
  moment(
    'river',
    38,
    false,
    'Đợi một chút… con mèo kia thường không cho ai đến gần đâu.',
    'Hana ngồi xổm bên lối đi, một ngón tay đặt lên môi.',
    'Con mèo có một chiếc tất trắng. Hana gọi khẽ “Mugi”.',
    /meo|mugi|tat trang|khe|yen|cat|quiet/,
    'Nó tên Mugi. Thấy chưa, cứ ngồi yên thì nó tự đến.',
  ),
  moment(
    'night',
    72,
    false,
    'Ở quán toàn mùi cà phê, về đến nhà tớ chỉ muốn uống trà thôi.',
    'Cô gửi một tấm hình chiếc cốc men xanh cạnh chồng sách.',
    'Ở góc ảnh có túi trà rang. Hana nhắn thêm “Hojicha, không đường nhé”.',
    /tra|hojicha|ca phe|coc|duong|coffee|tea/,
    'Hojicha không đường. Tớ thích vị rang, với lại uống cà phê là tớ mất ngủ.',
  ),
  moment(
    'train',
    52,
    true,
    'Sáng nay có bài thuyết trình. Tớ còn chưa thuộc hết phần mở đầu.',
    'Hana lẩm nhẩm, tay nắm chặt những tấm thẻ giấy.',
    'Cô đã đeo tai nghe. Trên tấm thẻ đầu là dòng chữ “Thành phố qua ống kính”.',
    /thuyet trinh|ong kinh|may man|binh tinh|tu tin|luck|presentation/,
    'Cảm ơn cậu. Tớ sẽ thử nói như đang kể chuyện thôi.',
  ),
  moment(
    'campus',
    62,
    false,
    'Qua rồi! Thầy bảo tấm cuối làm thầy nhớ nhà.',
    'Lần đầu tiên cô cười mà không kịp che miệng.',
    'Tấm ảnh cuối là một ô cửa sổ sáng đèn. Cô đang muốn kể tiếp.',
    /cuoi|thay|nha|anh|cua so|thuyet trinh|ke|window|photo/,
    'Ô cửa đó là nhà bà tớ. Hồi bé tớ cứ nhìn đèn mà tìm đường về.',
  ),
  moment(
    'river',
    32,
    false,
    'Gió to quá… ôi, bản in của tớ!',
    'Một tờ giấy lướt ngang mũi giày bạn.',
    'Hana đang giữ chặt cả tập ảnh. Tờ giấy sắp bay xuống nước.',
    /giay|giu|nhat|anh|gio|paper|catch/,
    'Cứu được rồi! Tớ nợ cậu một lần nhé.',
    'Giữ hộ bản in',
  ),
  moment(
    'night',
    80,
    false,
    'Cuối tuần bờ sông có triển lãm ảnh ngoài trời. Nghe hay nhỉ.',
    'Cô gửi đường dẫn, rồi vội thêm một nhãn dán ngượng ngùng.',
    'Đó là triển lãm ảnh phim. Con đường dọc bờ sông cũng nằm trong bản đồ.',
    /trien lam|anh|song|ngoai troi|phim|gallery|photo|river/,
    'Ừ. Tớ thích mấy chỗ có thể vừa đi bộ vừa xem ảnh, không cần nói suốt.',
  ),
  moment(
    'cafe',
    42,
    true,
    'Tớ pha nhầm hai đơn liên tiếp rồi. Cho tớ một phút nhé.',
    'Cô cúi đầu xin lỗi, môi mím lại.',
    'Máy xay kêu vang. Cô đang cố nghe lại đơn của khách phía sau.',
    /khong sao|cho|cu tu|khong voi|khoan|wait|take your time/,
    'Ừm. Cảm ơn vì đã chờ tớ.',
  ),
  moment(
    'campus',
    57,
    false,
    'Tớ phải đem đống này lên phòng câu lạc bộ trước tiết chiều.',
    'Cô thử đẩy cánh cửa bằng khuỷu tay.',
    'Hai tay Hana đều bận ôm sách. Cánh cửa mở về phía bạn.',
    /mo cua|sach|cau lac bo|giu cua|door|book/,
    'Cửa nặng lắm đấy. Cậu giữ giúp tớ một giây nhé.',
    'Giữ cửa giúp cô',
  ),
  moment(
    'river',
    36,
    false,
    'Ngày dài thật. Tớ chỉ muốn đứng đây thêm năm phút nữa.',
    'Cô tựa vào lan can, khép mắt giữa làn gió.',
    'Hoàng hôn nhuộm hồng mặt nước. Hana đã cất điện thoại đi.',
    /nam phut|5 phut|dung|gio|hoang hon|yen|sunset|quiet/,
    'Mình cứ nhìn trời một lát nhé. Đẹp vậy mà.',
  ),
  moment(
    'night',
    73,
    false,
    'Tớ vừa xem lại lịch. Cuối tuần này chỉ rảnh đúng @time thôi.',
    'Một ảnh chụp lịch làm thêm hiện lên trong khung chat.',
    'Hana đã khoanh một ô duy nhất. Triển lãm ảnh ven sông mở đến 21 giờ.',
    /lich|ranh|cuoi tuan|ca lam|trien lam|thu bay|chu nhat|weekend|sunday|schedule/,
    'Ừ, những giờ khác tớ đều có ca hoặc phải làm bài nhóm.',
  ),
  moment(
    'train',
    45,
    true,
    'Sắp đóng cửa tàu rồi, nói chuyện sau nhé!',
    'Cô vẫy tay, đã bước một chân lên tàu.',
    'Điện thoại cô chuyển sang chế độ im lặng.',
    /sau|di nhe|tau|kip|bye|later/,
    'Ừ, gặp sau nhé!',
  ),
  moment(
    'campus',
    67,
    false,
    'Ở đây có cả câu lạc bộ karaoke. Cậu thích chỗ đông người không?',
    'Hana đứng cách bàn đăng ký vài bước.',
    'Cô hơi nhăn mặt mỗi khi loa hú và nhìn về phía hàng cây yên tĩnh.',
    /karaoke|dong|on ao|tinh|nguoi|it nguoi|quiet|crowd/,
    'Tớ sợ tiếng ồn lắm. Hai đứa đi bộ với nhau thì dễ nói chuyện hơn.',
  ),
  moment(
    'river',
    39,
    false,
    'Mugi không ở chỗ cũ. Chắc nó trốn gió ở đâu rồi.',
    'Cô kiễng chân nhìn qua hàng rào.',
    'Một cái đuôi thò ra sau băng ghế cạnh gốc cây.',
    /mugi|meo|duoi|ghe|cay|cat/,
    'Kìa, sau ghế! Xem nó ngủ ngon chưa.',
    'Chỉ chỗ Mugi',
  ),
  moment(
    'night',
    86,
    false,
    'Tớ đang chọn ảnh để in bưu thiếp. Cậu chọn sân ga hay bờ sông?',
    'Hai tấm ảnh lần lượt hiện ra. Cô vẫn đang trực tuyến.',
    'Ảnh sân ga bị cháy sáng ở mép, ảnh bờ sông có bóng Mugi.',
    /san ga|song|meo|mugi|tau|buu thiep|river|station/,
    'Tớ sẽ gửi cậu bản in đầu tiên. Nhớ chừa chỗ trên bàn học nhé.',
  ),
  moment(
    'cafe',
    58,
    true,
    'Ngày nghỉ mà khách còn đông hơn cả hôm thường.',
    'Hana đi vòng qua bàn bạn, hai tay bưng khay.',
    'Một chiếc ghế trống chắn ngay lối đi.',
    /ghe|tranh|khay|loi|chair|tray/,
    'Đúng cái ghế đó, cứ vướng suốt. Cảm ơn cậu nhé!',
    'Kéo ghế vào',
  ),
  moment(
    'train',
    56,
    false,
    'Tớ có mười phút trước chuyến kế tiếp. Cậu đi đâu thế?',
    'Cô tháo một bên tai nghe và nhường bạn nửa ghế.',
    'Hana đang xem lại lịch cuối tuần. Chỉ còn trống @time.',
    /tau|phut|di |ga|nhac|tai nghe|train|music/,
    'Tớ đang nghe nhạc phim. Cậu muốn nghe chung một đoạn không?',
  ),
  moment(
    'river',
    33,
    false,
    'Hôm nay tớ đi bộ nhiều quá. Chân muốn rời ra rồi.',
    'Cô ngồi xuống ghế và xoa nhẹ mắt cá.',
    'Một chỗ trống cạnh cô và một máy bán trà tự động ở ngay bên kia đường.',
    /nghi|ngoi|tra|hojicha|ghe|chan|rest|tea/,
    'Ngồi đây hóng gió chút nhé. Chỉ một lát thôi.',
    'Mua trà rang',
  ),
  moment(
    'night',
    70,
    false,
    'Cậu có bao giờ thấy tiếc vì không kịp chụp một khoảnh khắc nào đó không?',
    'Đã vài phút kể từ tin nhắn gần nhất.',
    'Cô gửi thêm một dòng “Đôi khi tớ cũng sợ bỏ lỡ”.',
    /tiec|khoanh khac|nho|anh|bo lo|giu|miss|moment/,
    'Có những thứ chỉ cần hai người cùng nhớ, phải không?',
  ),
  moment(
    'cafe',
    48,
    true,
    'Sáng nay bánh hoa anh đào bán hết sớm quá.',
    'Cô tháo tấm bảng nhỏ trước tủ bánh.',
    'Đã có khách chờ sau lưng bạn. Cô sắp phải nhận đơn tiếp theo.',
    /banh|latte|khong sao|hoa|cake/,
    'Ừ, lần sau tớ để dành cho cậu một chiếc.',
  ),
  moment(
    'train',
    69,
    false,
    'Tớ vừa lấy máy ảnh ở tiệm về. Cuối cùng cũng sửa xong rồi.',
    'Cô đeo dây máy ảnh lên cổ, nhìn ra bầu trời xanh.',
    'Vé triển lãm ven sông vẫn nằm trong túi máy ảnh. Lịch trống của cô là @time.',
    /may anh|sua|chup|bau troi|phim|camera|film/,
    'Tớ muốn thử nó ở bờ sông, lúc đèn bắt đầu lên ấy.',
  ),
  moment(
    'river',
    48,
    false,
    'Mới đó mà đã hết một tuần rồi nhỉ.',
    'Hana nâng máy ảnh, chờ đoàn tàu chạy ngang cầu.',
    'Ánh đèn triển lãm vừa bật dọc lối đi.',
    /tuan|tau|anh|cau|den|week|train/,
    'Tớ cứ ngỡ thứ Hai chỉ mới hôm qua.',
  ),
  moment(
    'night',
    55,
    false,
    'Ngày mai lại bắt đầu một tuần mới rồi. Cảm ơn cậu vì những ngày qua.',
    'Khung chat chìm vào im lặng.',
    'Triển lãm đã đóng cửa. Trên lịch, tuần mới sắp bắt đầu.',
    /tuan|cam on|ngu ngon|good night|thanks/,
    'Ngủ ngon nhé. Hẹn gặp ở quán.',
  ),
]
export function sceneAt(state) {
  const s = week[state.slot]
  const format = (str) => str.replace('@time', dates[state.free].replace(' · ', ' lúc '))
  const wary = state.stats.annoyance >= 45 || state.stats.guard >= 86
  // Consequences turn up in later encounters, even if the player never opens the notebook.
  const remembers = (slot, kind) => state.log.some((e) => e.slot === slot && e.kind === kind)
  let line = format(s.line)
  if (!wary && state.slot === 5 && remembers(0, 'help'))
    line = 'Hôm nay lại thiếu người. Nhờ cậu hôm qua mà chồng khay vẫn còn nguyên đấy.'
  if (!wary && state.slot === 9 && remembers(4, 'help'))
    line = 'Cậu nhặt thẻ tàu hôm qua cứu tớ đấy. Vừa kịp thuyết trình. Thầy thích ảnh cuối lắm!'
  if (!wary && state.slot === 11 && remembers(10, 'help'))
    line = 'Tấm ảnh cậu giữ giúp tớ sẽ được treo ở triển lãm ngoài trời ven sông cuối tuần này đấy.'
  if (!wary && state.slot === 19 && remembers(18, 'help'))
    line = 'Nhờ cậu mà tớ chụp được Mugi. In bưu thiếp thì chọn ảnh sân ga hay bờ sông nhỉ?'
  return {
    ...s,
    line,
    detail: format(s.detail),
    cue: wary
      ? s.place === 'night'
        ? 'Cô giữ khoảng cách, chỉ gửi một dòng ngắn.'
        : 'Cô ngập ngừng, giữ một khoảng cách rõ rệt.'
      : s.cue,
    expression: wary
      ? 'guarded'
      : s.energy < 40
        ? 'tired'
        : state.stats.trust >= 55 && !s.busy
          ? 'warm_smile'
          : 'neutral',
  }
}
