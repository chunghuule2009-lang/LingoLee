import type { SentenceExercise } from '../types';

export type RawWord = [en: string, ipa: string, vi: string, exEn: string, exVi: string];

export interface RawLesson {
  title: string;
  subtitle: string;
  xp: number;
  gems: number;
  words: RawWord[];
  sentences: SentenceExercise[];
}

export interface RawUnit {
  id: number;
  title: string;
  subtitle: string;
  color: string;
  colorDark: string;
  icon: string;
  lessons: RawLesson[];
}

export const EXTRA_RAW_UNITS: RawUnit[] = [
  {
    id: 11,
    title: 'Học tập, Đại học & IELTS',
    subtitle: 'Từ vựng học thuật, thi cử và kỹ năng nghiên cứu',
    color: '#4F46E5',
    colorDark: '#3730A3',
    icon: 'grad',
    lessons: [
      {
        title: 'Lớp học & Bài giảng',
        subtitle: 'Nghe giảng, ghi chép và thuyết trình',
        xp: 35, gems: 25,
        words: [
          ['Lecture', '/ˈlektʃər/', 'Bài giảng đại học', 'The morning lecture was super inspiring.', 'Bài giảng sáng nay cực kỳ truyền cảm hứng.'],
          ['Assignment', '/əˈsaɪnmənt/', 'Bài tập lớn', 'I submitted my assignment before midnight.', 'Tôi đã nộp bài tập lớn trước nửa đêm.'],
          ['Research', '/rɪˈsɜːrtʃ/', 'Nghiên cứu', 'She is doing research on clean energy.', 'Cô ấy đang nghiên cứu về năng lượng sạch.'],
          ['Scholarship', '/ˈskɑːlərʃɪp/', 'Học bổng', 'He won a full scholarship abroad.', 'Anh ấy giành học bổng toàn phần du học.'],
          ['Curriculum', '/kəˈrɪkjələm/', 'Chương trình học', 'Coding is part of the new curriculum.', 'Lập trình nằm trong chương trình học mới.'],
          ['Seminar', '/ˈsemɪnɑːr/', 'Hội thảo chuyên đề', 'Join our weekend English seminar.', 'Tham gia hội thảo tiếng Anh cuối tuần nhé.'],
          ['Summary', '/ˈsʌməri/', 'Bản tóm tắt', 'Write a short summary of chapter two.', 'Viết một bản tóm tắt ngắn chương hai.'],
          ['Reference', '/ˈrefrəns/', 'Tài liệu tham khảo', 'Add reliable references to your essay.', 'Thêm tài liệu tham khảo uy tín vào bài luận.'],
          ['Concentrate', '/ˈkɑːnsntreɪt/', 'Tập trung cao độ', 'Turn off notifications to concentrate.', 'Tắt thông báo để tập trung hơn.'],
          ['Fluency', '/ˈfluːənsi/', 'Sự lưu loát', 'Daily speaking builds real fluency.', 'Luyện nói mỗi ngày tạo sự lưu loát thật sự.'],
        ],
        sentences: [
          { en: 'Daily speaking builds real fluency', vi: 'Luyện nói mỗi ngày xây dựng sự lưu loát thật sự', distractors: ['sleep', 'late', 'exam'] },
          { en: 'He won a full scholarship abroad', vi: 'Anh ấy giành học bổng toàn phần ở nước ngoài', distractors: ['lost', 'book', 'home'] },
        ],
      },
      {
        title: 'Kỳ thi & Đánh giá',
        subtitle: 'Ôn thi hiệu quả, đạt điểm cao',
        xp: 35, gems: 25,
        words: [
          ['Certificate', '/sərˈtɪfɪkət/', 'Chứng chỉ', 'This certificate boosts your resume.', 'Chứng chỉ này làm đẹp hồ sơ của bạn.'],
          ['Candidate', '/ˈkændɪdət/', 'Thí sinh / Ứng viên', 'Every candidate has forty minutes.', 'Mỗi thí sinh có bốn mươi phút.'],
          ['Evaluate', '/ɪˈvæljueɪt/', 'Đánh giá', 'Teachers evaluate both writing and speaking.', 'Giáo viên đánh giá cả viết và nói.'],
          ['Strategy', '/ˈstrætədʒi/', 'Chiến lược làm bài', 'Use a smart strategy for reading tests.', 'Dùng chiến lược thông minh cho bài đọc.'],
          ['Accurate', '/ˈækjərət/', 'Chính xác', 'Your pronunciation is very accurate.', 'Phát âm của bạn rất chính xác.'],
          ['Mistake', '/mɪˈsteɪk/', 'Lỗi sai', 'Every mistake helps you grow faster.', 'Mỗi lỗi sai giúp bạn tiến bộ nhanh hơn.'],
          ['Analyze', '/ˈænəlaɪz/', 'Phân tích', 'Analyze the chart before writing.', 'Phân tích biểu đồ trước khi viết.'],
          ['Argument', '/ˈɑːrɡjumənt/', 'Lập luận', 'Support your argument with clear examples.', 'Củng cố lập luận bằng ví dụ rõ ràng.'],
          ['Conclusion', '/kənˈkluːʒn/', 'Kết luận', 'End your essay with a strong conclusion.', 'Kết thúc bài luận bằng kết luận sắc bén.'],
          ['Achieve', '/əˈtʃiːv/', 'Đạt được', 'Stay consistent to achieve your goal.', 'Kiên trì đều đặn để đạt mục tiêu.'],
        ],
        sentences: [
          { en: 'Every mistake helps you grow faster', vi: 'Mỗi lỗi sai giúp bạn tiến bộ nhanh hơn', distractors: ['stop', 'slow', 'fail'] },
          { en: 'Stay consistent to achieve your goal', vi: 'Giữ kiên trì để đạt mục tiêu của bạn', distractors: ['quit', 'forget', 'dream'] },
        ],
      },
      {
        title: 'Tư duy & Kỹ năng mềm',
        subtitle: 'Kỹ năng tự học thời đại mới',
        xp: 40, gems: 25,
        words: [
          ['Critical', '/ˈkrɪtɪkl/', 'Phản biện / Quan trọng', 'Critical thinking solves hard problems.', 'Tư duy phản biện giải quyết bài toán khó.'],
          ['Curiosity', '/ˌkjʊriˈɑːsəti/', 'Sự tò mò học hỏi', 'Curiosity keeps learning exciting.', 'Sự tò mò giúp việc học luôn thú vị.'],
          ['Discipline', '/ˈdɪsəplɪn/', 'Tính kỷ luật', 'Discipline beats short-term motivation.', 'Kỷ luật chiến thắng cảm hứng nhất thời.'],
          ['Mentor', '/ˈmentɔːr/', 'Người cố vấn', 'A great mentor saves you years.', 'Một cố vấn giỏi tiết kiệm cho bạn nhiều năm.'],
          ['Perspective', '/pərˈspektɪv/', 'Góc nhìn', 'Travel widens your perspective.', 'Du lịch mở rộng góc nhìn của bạn.'],
          ['Knowledge', '/ˈnɑːlɪdʒ/', 'Kiến thức', 'Share your knowledge generously.', 'Hãy chia sẻ kiến thức rộng rãi.'],
          ['Progress', '/ˈprɑːɡres/', 'Sự tiến bộ', 'Track your daily progress here.', 'Theo dõi tiến bộ hằng ngày của bạn tại đây.'],
          ['Mastery', '/ˈmæstəri/', 'Sự thành thạo', 'Mastery comes from focused practice.', 'Sự thành thạo đến từ luyện tập tập trung.'],
          ['Potential', '/pəˈtenʃl/', 'Tiềm năng', 'You have huge potential to succeed.', 'Bạn có tiềm năng rất lớn để thành công.'],
          ['Breakthrough', '/ˈbreɪkθruː/', 'Bước đột phá', 'Practice led to a big breakthrough.', 'Luyện tập tạo nên bước đột phá lớn.'],
        ],
        sentences: [
          { en: 'Curiosity keeps learning exciting', vi: 'Sự tò mò giúp việc học luôn thú vị', distractors: ['boring', 'tired', 'slow'] },
          { en: 'Travel widens your perspective', vi: 'Du lịch mở rộng góc nhìn của bạn', distractors: ['closes', 'small', 'room'] },
        ],
      },
    ],
  },
  {
    id: 12,
    title: 'Nhà cửa & Đời sống hằng ngày',
    subtitle: 'Không gian sống, tiện ích và sinh hoạt thường nhật',
    color: '#0891B2',
    colorDark: '#0E7490',
    icon: 'home',
    lessons: [
      {
        title: 'Không gian sống tiện nghi',
        subtitle: 'Căn hộ, nội thất và trang trí',
        xp: 35, gems: 25,
        words: [
          ['Apartment', '/əˈpɑːrtmənt/', 'Căn hộ chung cư', 'Our apartment has a sunny balcony.', 'Căn hộ chúng tôi có ban công đầy nắng.'],
          ['Balcony', '/ˈbælkəni/', 'Ban công', 'I love drinking coffee on the balcony.', 'Tôi thích uống cà phê ngoài ban công.'],
          ['Furniture', '/ˈfɜːrnɪtʃər/', 'Đồ nội thất', 'Minimalist furniture makes rooms larger.', 'Nội thất tối giản giúp phòng rộng hơn.'],
          ['Neighborhood', '/ˈneɪbərhʊd/', 'Khu dân cư', 'This is a quiet, safe neighborhood.', 'Đây là khu dân cư yên tĩnh và an toàn.'],
          ['Appliance', '/əˈplaɪəns/', 'Thiết bị gia dụng', 'Smart appliances save electricity.', 'Thiết bị thông minh giúp tiết kiệm điện.'],
          ['Kitchen', '/ˈkɪtʃɪn/', 'Nhà bếp', 'The kitchen smells like fresh bread.', 'Nhà bếp thơm mùi bánh mì mới nướng.'],
          ['Laundry', '/ˈlɔːndri/', 'Giặt giũ', 'I do the laundry every Sunday.', 'Tôi giặt quần áo mỗi Chủ nhật.'],
          ['Organize', '/ˈɔːrɡənaɪz/', 'Sắp xếp gọn gàng', 'Organize your desk before studying.', 'Sắp xếp bàn gọn gàng trước khi học.'],
          ['Cozy', '/ˈkoʊzi/', 'Ấm cúng', 'Warm lights make the room feel cozy.', 'Đèn vàng làm căn phòng thật ấm cúng.'],
          ['Rent', '/rent/', 'Tiền thuê nhà', 'Monthly rent includes Wi-Fi and water.', 'Tiền thuê tháng đã gồm Wi-Fi và nước.'],
        ],
        sentences: [
          { en: 'Organize your desk before studying', vi: 'Sắp xếp bàn gọn gàng trước khi học', distractors: ['break', 'sleep', 'cook'] },
          { en: 'Warm lights make the room cozy', vi: 'Đèn ấm làm căn phòng trở nên ấm cúng', distractors: ['cold', 'noisy', 'dark'] },
        ],
      },
      {
        title: 'Thói quen & Lịch trình',
        subtitle: 'Quản lý ngày mới hiệu quả',
        xp: 35, gems: 25,
        words: [
          ['Commute', '/kəˈmjuːt/', 'Đi lại đi làm/học', 'My daily commute takes twenty minutes.', 'Quãng đường đi làm hằng ngày mất 20 phút.'],
          ['Alarm', '/əˈlɑːrm/', 'Báo thức', 'I set my alarm for six thirty.', 'Tôi đặt báo thức lúc 6 giờ 30.'],
          ['Grocery', '/ˈɡroʊsəri/', 'Đồ tạp hóa / Thực phẩm', 'Let us pick up groceries on the way home.', 'Mua ít thực phẩm trên đường về nhà nhé.'],
          ['Chore', '/tʃɔːr/', 'Việc nhà', 'Sharing chores keeps everyone happy.', 'Chia sẻ việc nhà giúp ai cũng vui vẻ.'],
          ['Deliver', '/dɪˈlɪvər/', 'Giao hàng', 'They deliver packages within two hours.', 'Họ giao hàng trong vòng 2 giờ.'],
          ['Repair', '/rɪˈper/', 'Sửa chữa', 'We need to repair the air conditioner.', 'Chúng ta cần sửa chiếc máy lạnh.'],
          ['Utility', '/juːˈtɪləti/', 'Tiện ích (điện, nước)', 'Pay utility bills online in seconds.', 'Thanh toán điện nước online trong vài giây.'],
          ['Weekend', '/ˈwiːkend/', 'Cuối tuần', 'Any fun plans for the weekend?', 'Cuối tuần có kế hoạch gì vui không?'],
          ['Unwind', '/ˌʌnˈwaɪnd/', 'Thư giãn sau giờ làm', 'Music helps me unwind at night.', 'Âm nhạc giúp tôi thư giãn buổi tối.'],
          ['Habit', '/ˈhæbɪt/', 'Thói quen', 'Reading ten pages daily is a great habit.', 'Đọc 10 trang sách mỗi ngày là thói quen tuyệt vời.'],
        ],
        sentences: [
          { en: 'Music helps me unwind at night', vi: 'Âm nhạc giúp tôi thư giãn vào buổi tối', distractors: ['rush', 'work', 'wake'] },
          { en: 'Pay utility bills online in seconds', vi: 'Thanh toán hóa đơn tiện ích trực tuyến trong vài giây', distractors: ['years', 'cash', 'wait'] },
        ],
      },
      {
        title: 'Giao thông & Thành phố',
        subtitle: 'Di chuyển thông minh trong đô thị',
        xp: 40, gems: 25,
        words: [
          ['Traffic', '/ˈtræfɪk/', 'Giao thông / Kẹt xe', 'Traffic is heavy during rush hour.', 'Giao thông đông đúc vào giờ cao điểm.'],
          ['Subway', '/ˈsʌbweɪ/', 'Tàu điện ngầm', 'Taking the subway is fast and cheap.', 'Đi tàu điện ngầm vừa nhanh vừa rẻ.'],
          ['Crosswalk', '/ˈkrɔːswɔːk/', 'Vạch sang đường', 'Use the crosswalk for safety.', 'Đi trên vạch sang đường cho an toàn.'],
          ['Parking', '/ˈpɑːrkɪŋ/', 'Bãi đỗ xe', 'Free parking is behind the building.', 'Bãi đỗ xe miễn phí nằm sau tòa nhà.'],
          ['Route', '/ruːt/', 'Tuyến đường', 'The map found a faster route.', 'Bản đồ đã tìm thấy tuyến đường nhanh hơn.'],
          ['Shortcut', '/ˈʃɔːrtkʌt/', 'Đường tắt', 'I know a quiet shortcut to the park.', 'Tôi biết một đường tắt yên tĩnh ra công viên.'],
          ['Downtown', '/ˌdaʊnˈtaʊn/', 'Trung tâm thành phố', 'Let us grab dinner downtown tonight.', 'Tối nay ra trung tâm ăn tối nhé.'],
          ['Pedestrian', '/pəˈdestriən/', 'Người đi bộ', 'The walking street is for pedestrians only.', 'Phố đi bộ chỉ dành cho người đi bộ.'],
          ['Intersection', '/ˌɪntərˈsekʃn/', 'Ngã tư / Giao lộ', 'Turn right at the next intersection.', 'Rẽ phải ở ngã tư tiếp theo.'],
          ['Landmark', '/ˈlændmɑːrk/', 'Địa danh nổi tiếng', 'That tower is our city landmark.', 'Tòa tháp đó là biểu tượng thành phố chúng tôi.'],
        ],
        sentences: [
          { en: 'Turn right at the next intersection', vi: 'Rẽ phải ở ngã tư tiếp theo', distractors: ['left', 'back', 'stop'] },
          { en: 'The map found a faster route', vi: 'Bản đồ đã tìm thấy tuyến đường nhanh hơn', distractors: ['slower', 'car', 'lost'] },
        ],
      },
    ],
  },
  {
    id: 13,
    title: 'Thiên nhiên, Thời tiết & Môi trường',
    subtitle: 'Trò chuyện về thời tiết, cảnh đẹp và sống xanh',
    color: '#059669',
    colorDark: '#047857',
    icon: 'sun',
    lessons: [
      {
        title: 'Thời tiết & Bốn mùa',
        subtitle: 'Dự báo thời tiết và cảm nhận khí hậu',
        xp: 35, gems: 25,
        words: [
          ['Forecast', '/ˈfɔːrkæst/', 'Dự báo thời tiết', 'Check the weather forecast before hiking.', 'Xem dự báo thời tiết trước khi leo núi.'],
          ['Breeze', '/briːz/', 'Làn gió nhẹ', 'A cool ocean breeze feels amazing.', 'Làn gió biển mát rượi thật sảng khoái.'],
          ['Humid', '/ˈhjuːmɪd/', 'Ẩm ướt / Nồm ẩm', 'Summer afternoons can get quite humid.', 'Buổi chiều mùa hè có thể khá oi ẩm.'],
          ['Thunderstorm', '/ˈθʌndərstɔːrm/', 'Cơn giông bão', 'A heavy thunderstorm arrived at dusk.', 'Một cơn giông lớn kéo đến lúc chạng vạng.'],
          ['Sunshine', '/ˈsʌnʃaɪn/', 'Ánh nắng mặt trời', 'Morning sunshine lifts everyone’s spirits.', 'Nắng sớm nâng tinh thần mọi người lên.'],
          ['Temperature', '/ˈtemprətʃər/', 'Nhiệt độ', 'The temperature drops quickly at night.', 'Nhiệt độ giảm nhanh vào ban đêm.'],
          ['Drizzle', '/ˈdrɪzl/', 'Mưa phùn nhẹ', 'It is just a light drizzle outside.', 'Ngoài trời chỉ đang mưa phùn nhẹ thôi.'],
          ['Rainbow', '/ˈreɪnboʊ/', 'Cầu vồng', 'Look! A bright rainbow appeared.', 'Nhìn kìa! Một cầu vồng rực rỡ vừa xuất hiện.'],
          ['Chilly', '/ˈtʃɪli/', 'Se lạnh', 'Bring a jacket, it feels chilly tonight.', 'Mang áo khoác nhé, tối nay hơi se lạnh.'],
          ['Season', '/ˈsiːzn/', 'Mùa trong năm', 'Autumn is my favorite season.', 'Mùa thu là mùa yêu thích nhất của tôi.'],
        ],
        sentences: [
          { en: 'Autumn is my favorite season', vi: 'Mùa thu là mùa yêu thích nhất của tôi', distractors: ['storm', 'hot', 'rain'] },
          { en: 'Check the weather forecast before hiking', vi: 'Xem dự báo thời tiết trước khi đi leo núi', distractors: ['cooking', 'sleep', 'late'] },
        ],
      },
      {
        title: 'Cảnh quan & Thiên nhiên',
        subtitle: 'Biển xanh, núi cao và hệ sinh thái',
        xp: 35, gems: 25,
        words: [
          ['Landscape', '/ˈlændskeɪp/', 'Phong cảnh thiên nhiên', 'Vietnam has breathtaking landscapes.', 'Việt Nam có những phong cảnh tuyệt đẹp.'],
          ['Waterfall', '/ˈwɔːtərfɔːl/', 'Thác nước', 'We hiked two miles to the waterfall.', 'Chúng tôi đi bộ hai dặm tới thác nước.'],
          ['Coastline', '/ˈkoʊstlaɪn/', 'Đường bờ biển', 'The coastline stretches for miles.', 'Đường bờ biển trải dài hàng dặm.'],
          ['Forest', '/ˈfɔːrɪst/', 'Khu rừng', 'Pine forests smell fresh after rain.', 'Rừng thông thơm mát sau cơn mưa.'],
          ['Valley', '/ˈvæli/', 'Thung lũng', 'Morning mist covered the green valley.', 'Sương sớm bao phủ thung lũng xanh.'],
          ['Sunrise', '/ˈsʌnraɪz/', 'Bình minh', 'We woke up early to watch the sunrise.', 'Chúng tôi dậy sớm ngắm bình minh.'],
          ['Sunset', '/ˈsʌnset/', 'Hoàng hôn', 'The sunset painted the sky pink.', 'Hoàng hôn nhuộm hồng cả bầu trời.'],
          ['Wildlife', '/ˈwaɪldlaɪf/', 'Động vật hoang dã', 'National parks protect rare wildlife.', 'Vườn quốc gia bảo vệ động vật quý hiếm.'],
          ['Horizon', '/həˈraɪzn/', 'Đường chân trời', 'Ships appeared along the horizon.', 'Những con tàu hiện ra nơi đường chân trời.'],
          ['Peaceful', '/ˈpiːsfl/', 'Yên bình', 'Camping in the mountains is so peaceful.', 'Cắm trại trên núi thật yên bình.'],
        ],
        sentences: [
          { en: 'We woke up early to watch sunrise', vi: 'Chúng tôi dậy sớm để ngắm bình minh', distractors: ['late', 'sleep', 'night'] },
          { en: 'National parks protect rare wildlife', vi: 'Vườn quốc gia bảo vệ động vật hoang dã quý hiếm', distractors: ['city', 'traffic', 'store'] },
        ],
      },
      {
        title: 'Sống xanh & Bền vững',
        subtitle: 'Bảo vệ hành tinh từ thói quen nhỏ',
        xp: 40, gems: 25,
        words: [
          ['Recycle', '/ˌriːˈsaɪkl/', 'Tái chế', 'Always recycle paper and glass bottles.', 'Luôn tái chế giấy và chai thủy tinh.'],
          ['Renewable', '/rɪˈnuːəbl/', 'Tái tạo (năng lượng)', 'Solar power is a clean renewable source.', 'Điện mặt trời là nguồn năng lượng tái tạo sạch.'],
          ['Sustainable', '/səˈsteɪnəbl/', 'Bền vững', 'Choose sustainable habits every day.', 'Chọn thói quen bền vững mỗi ngày.'],
          ['Pollution', '/pəˈluːʃn/', 'Ô nhiễm', 'Electric bikes help cut air pollution.', 'Xe điện giúp giảm ô nhiễm không khí.'],
          ['Conserve', '/kənˈsɜːrv/', 'Bảo tồn / Tiết kiệm', 'Conserve water whenever possible.', 'Tiết kiệm nước bất cứ khi nào có thể.'],
          ['Organic', '/ɔːrˈɡænɪk/', 'Hữu cơ', 'Local markets sell fresh organic fruit.', 'Chợ địa phương bán trái cây hữu cơ tươi.'],
          ['Climate', '/ˈklaɪmət/', 'Khí hậu', 'Global climate affects every country.', 'Khí hậu toàn cầu ảnh hưởng mọi quốc gia.'],
          ['Eco-friendly', '/ˌiːkoʊ ˈfrendli/', 'Thân thiện môi trường', 'Bring an eco-friendly tote bag.', 'Mang theo túi vải thân thiện môi trường nhé.'],
          ['Carbon', '/ˈkɑːrbən/', 'Các-bon / Khí thải', 'Planting trees offsets carbon emissions.', 'Trồng cây giúp bù đắp khí thải các-bon.'],
          ['Planet', '/ˈplænɪt/', 'Hành tinh', 'Small green actions protect our planet.', 'Hành động xanh nhỏ bảo vệ hành tinh chúng ta.'],
        ],
        sentences: [
          { en: 'Small green actions protect our planet', vi: 'Hành động xanh nhỏ bảo vệ hành tinh của chúng ta', distractors: ['waste', 'harm', 'smoke'] },
          { en: 'Always recycle paper and glass bottles', vi: 'Luôn tái chế giấy và chai thủy tinh', distractors: ['throw', 'burn', 'buy'] },
        ],
      },
    ],
  },
  {
    id: 14,
    title: 'Kinh doanh, Tài chính & Khởi nghiệp',
    subtitle: 'Giao tiếp thương mại, đầu tư và phát triển sản phẩm',
    color: '#D97706',
    colorDark: '#B45309',
    icon: 'chart',
    lessons: [
      {
        title: 'Khởi nghiệp & Sản phẩm',
        subtitle: 'Ý tưởng, người dùng và tăng trưởng',
        xp: 40, gems: 30,
        words: [
          ['Startup', '/ˈstɑːrtʌp/', 'Công ty khởi nghiệp', 'Their tech startup grew rapidly this year.', 'Startup công nghệ của họ tăng trưởng thần tốc năm nay.'],
          ['Founder', '/ˈfaʊndər/', 'Nhà sáng lập', 'The founder pitched the app to investors.', 'Nhà sáng lập giới thiệu app với nhà đầu tư.'],
          ['Launch', '/lɔːntʃ/', 'Ra mắt sản phẩm', 'We plan to launch version two next month.', 'Chúng tôi dự định ra mắt bản 2 tháng sau.'],
          ['Revenue', '/ˈrevənuː/', 'Doanh thu', 'Monthly revenue doubled after the redesign.', 'Doanh thu tháng tăng gấp đôi sau khi thiết kế lại.'],
          ['Profit', '/ˈprɑːfɪt/', 'Lợi nhuận', 'Smart pricing increased net profit.', 'Định giá thông minh giúp tăng lợi nhuận ròng.'],
          ['Customer', '/ˈkʌstəmər/', 'Khách hàng', 'Listen closely to every customer review.', 'Lắng nghe kỹ từng đánh giá của khách hàng.'],
          ['Brand', '/brænd/', 'Thương hiệu', 'A clean logo makes a memorable brand.', 'Logo gọn gàng tạo nên thương hiệu dễ nhớ.'],
          ['Market', '/ˈmɑːrkɪt/', 'Thị trường', 'Study the market before building features.', 'Nghiên cứu thị trường trước khi làm tính năng.'],
          ['Subscription', '/səbˈskrɪpʃn/', 'Gói thuê bao định kỳ', 'Monthly subscriptions create steady income.', 'Gói thuê bao tháng tạo nguồn thu ổn định.'],
          ['Growth', '/ɡroʊθ/', 'Sự tăng trưởng', 'User referrals drive organic growth.', 'Người dùng giới thiệu nhau tạo tăng trưởng tự nhiên.'],
        ],
        sentences: [
          { en: 'Listen closely to every customer review', vi: 'Lắng nghe kỹ từng đánh giá của khách hàng', distractors: ['ignore', 'close', 'price'] },
          { en: 'A clean logo makes a memorable brand', vi: 'Logo đẹp gọn tạo nên thương hiệu dễ nhớ', distractors: ['ugly', 'forget', 'slow'] },
        ],
      },
      {
        title: 'Tài chính cá nhân',
        subtitle: 'Tiết kiệm, đầu tư và quản lý tiền thông minh',
        xp: 40, gems: 30,
        words: [
          ['Invest', '/ɪnˈvest/', 'Đầu tư', 'Invest in your skills first.', 'Hãy đầu tư vào kỹ năng của bản thân trước.'],
          ['Savings', '/ˈseɪvɪŋz/', 'Tiền tiết kiệm', 'Build emergency savings every month.', 'Xây quỹ tiết kiệm dự phòng mỗi tháng.'],
          ['Income', '/ˈɪnkʌm/', 'Thu nhập', 'Create multiple streams of income.', 'Tạo ra nhiều nguồn thu nhập khác nhau.'],
          ['Expense', '/ɪkˈspens/', 'Chi phí', 'Track your daily expenses carefully.', 'Theo dõi chi tiêu hằng ngày cẩn thận.'],
          ['Interest', '/ˈɪntrəst/', 'Lãi suất', 'Compound interest grows wealth over time.', 'Lãi kép giúp tài sản tăng trưởng theo thời gian.'],
          ['Asset', '/ˈæset/', 'Tài sản', 'Knowledge is your strongest asset.', 'Kiến thức là tài sản mạnh nhất của bạn.'],
          ['Transaction', '/trænˈzækʃn/', 'Giao dịch', 'Every bank transaction is instant now.', 'Mọi giao dịch ngân hàng nay đều tức thì.'],
          ['Transfer', '/ˈtrænsfər/', 'Chuyển khoản', 'Scan the QR code to transfer money.', 'Quét mã QR để chuyển khoản nhé.'],
          ['Financial', '/faɪˈnænʃl/', 'Thuộc tài chính', 'Set clear financial goals this year.', 'Đặt mục tiêu tài chính rõ ràng năm nay.'],
          ['Wealth', '/welθ/', 'Sự thịnh vượng / Giàu có', 'Patience is the secret to lasting wealth.', 'Kiên nhẫn là bí quyết thịnh vượng bền vững.'],
        ],
        sentences: [
          { en: 'Knowledge is your strongest asset', vi: 'Kiến thức là tài sản mạnh nhất của bạn', distractors: ['debt', 'weak', 'loss'] },
          { en: 'Invest in your skills first', vi: 'Hãy đầu tư vào kỹ năng của bạn trước tiên', distractors: ['waste', 'last', 'spend'] },
        ],
      },
      {
        title: 'Đàm phán & Hợp tác',
        subtitle: 'Thương lượng chuyên nghiệp và ký kết',
        xp: 45, gems: 30,
        words: [
          ['Negotiate', '/nɪˈɡoʊʃieɪt/', 'Đàm phán', 'Always negotiate for a win-win deal.', 'Luôn đàm phán hướng tới thỏa thuận đôi bên cùng có lợi.'],
          ['Partnership', '/ˈpɑːrtnərʃɪp/', 'Quan hệ đối tác', 'This partnership benefits both teams.', 'Mối quan hệ đối tác này có lợi cho cả hai đội.'],
          ['Contract', '/ˈkɑːntrækt/', 'Hợp đồng', 'Read the contract carefully before signing.', 'Đọc kỹ hợp đồng trước khi ký tên.'],
          ['Proposal', '/prəˈpoʊzl/', 'Bản đề xuất', 'They loved our creative design proposal.', 'Họ rất thích bản đề xuất thiết kế sáng tạo của ta.'],
          ['Agreement', '/əˈɡriːmənt/', 'Sự thỏa thuận', 'We reached a fair agreement today.', 'Chúng ta đã đạt được thỏa thuận công bằng hôm nay.'],
          ['Value', '/ˈvæljuː/', 'Giá trị mang lại', 'Focus on delivering real value.', 'Tập trung mang lại giá trị thực sự.'],
          ['Expand', '/ɪkˈspænd/', 'Mở rộng quy mô', 'The app is ready to expand globally.', 'Ứng dụng đã sẵn sàng mở rộng ra toàn cầu.'],
          ['Opportunity', '/ˌɑːpərˈtuːnəti/', 'Cơ hội', 'English opens global career opportunities.', 'Tiếng Anh mở ra cơ hội sự nghiệp toàn cầu.'],
          ['Client', '/ˈklaɪənt/', 'Khách hàng / Đối tác', 'Keep your clients updated clearly.', 'Cập nhật tiến độ rõ ràng cho khách hàng.'],
          ['Success', '/səkˈses/', 'Thành công', 'Consistent effort leads to success.', 'Nỗ lực bền bỉ sẽ dẫn tới thành công.'],
        ],
        sentences: [
          { en: 'English opens global career opportunities', vi: 'Tiếng Anh mở ra các cơ hội nghề nghiệp toàn cầu', distractors: ['closes', 'small', 'local'] },
          { en: 'Focus on delivering real value', vi: 'Tập trung mang lại giá trị thực sự', distractors: ['fake', 'hide', 'delay'] },
        ],
      },
    ],
  },
  {
    id: 15,
    title: 'Phỏng vấn & Giao tiếp đỉnh cao',
    subtitle: 'Tự tin thuyết phục, phỏng vấn xin việc và kết nối quốc tế',
    color: '#E11D48',
    colorDark: '#BE123C',
    icon: 'award',
    lessons: [
      {
        title: 'Phỏng vấn ấn tượng',
        subtitle: 'Trả lời tự tin, nổi bật năng lực bản thân',
        xp: 45, gems: 35,
        words: [
          ['Strength', '/streŋθ/', 'Điểm mạnh', 'My greatest strength is fast learning.', 'Điểm mạnh nhất của tôi là học rất nhanh.'],
          ['Experience', '/ɪkˈspɪriəns/', 'Kinh nghiệm', 'I have three years of hands-on experience.', 'Tôi có 3 năm kinh nghiệm thực chiến.'],
          ['Achievement', '/əˈtʃiːvmənt/', 'Thành tựu', 'Share your proudest achievement.', 'Hãy chia sẻ thành tựu đáng tự hào nhất của bạn.'],
          ['Adaptable', '/əˈdæptəbl/', 'Linh hoạt thích nghi', 'Being adaptable helps in fast teams.', 'Linh hoạt thích nghi rất có lợi trong đội ngũ nhanh.'],
          ['Qualification', '/ˌkwɑːlɪfɪˈkeɪʃn/', 'Bằng cấp / Năng lực', 'You meet every job qualification.', 'Bạn đáp ứng mọi tiêu chuẩn công việc.'],
          ['Portfolio', '/pɔːrtˈfoʊlioʊ/', 'Hồ sơ dự án cá nhân', 'Show your live apps in your portfolio.', 'Hãy đưa các app thực tế vào hồ sơ dự án.'],
          ['Passion', '/ˈpæʃn/', 'Đam mê', 'Speak with genuine passion and clarity.', 'Hãy nói bằng đam mê thật sự và rõ ràng.'],
          ['Challenge', '/ˈtʃælɪndʒ/', 'Thử thách', 'Every challenge is a chance to shine.', 'Mỗi thử thách là cơ hội để tỏa sáng.'],
          ['Reliable', '/rɪˈlaɪəbl/', 'Đáng tin cậy', 'Teams love working with reliable people.', 'Đội nhóm thích làm việc cùng người đáng tin cậy.'],
          ['Hired', '/ˈhaɪərd/', 'Được tuyển dụng', 'Congratulations, you are officially hired!', 'Chúc mừng, bạn đã chính thức trúng tuyển!'],
        ],
        sentences: [
          { en: 'My greatest strength is fast learning', vi: 'Điểm mạnh lớn nhất của tôi là học nhanh', distractors: ['weak', 'slow', 'late'] },
          { en: 'Every challenge is a chance to shine', vi: 'Mỗi thử thách là một cơ hội để tỏa sáng', distractors: ['fear', 'hide', 'quit'] },
        ],
      },
      {
        title: 'Thuyết trình & Tranh biện',
        subtitle: 'Diễn đạt mạch lạc, thu hút người nghe',
        xp: 45, gems: 35,
        words: [
          ['Highlight', '/ˈhaɪlaɪt/', 'Nhấn mạnh điểm chính', 'Let me highlight three key benefits.', 'Để tôi nhấn mạnh ba lợi ích chính.'],
          ['Convince', '/kənˈvɪns/', 'Thuyết phục', 'Real numbers convince any audience.', 'Số liệu thực tế thuyết phục mọi khán giả.'],
          ['Clarify', '/ˈklærəfaɪ/', 'Làm rõ ý', 'Could you clarify that last point?', 'Bạn có thể làm rõ điểm cuối đó không?'],
          ['Summarize', '/ˈsʌməraɪz/', 'Tổng kết lại', 'To summarize, our plan saves time.', 'Tóm lại, kế hoạch của chúng ta tiết kiệm thời gian.'],
          ['Audience', '/ˈɔːdiəns/', 'Khán giả / Người nghe', 'Keep eye contact with your audience.', 'Giữ giao tiếp bằng mắt với khán giả.'],
          ['Impact', '/ˈɪmpækt/', 'Tác động / Ảnh hưởng', 'Clear storytelling creates huge impact.', 'Cách kể chuyện rõ ràng tạo tác động lớn.'],
          ['Solution', '/səˈluːʃn/', 'Giải pháp', 'Always bring a solution, not just problems.', 'Luôn mang theo giải pháp chứ đừng chỉ nêu vấn đề.'],
          ['Insight', '/ˈɪnsaɪt/', 'Góc nhìn sâu sắc', 'Thank you for that brilliant insight!', 'Cảm ơn góc nhìn sâu sắc tuyệt vời đó!'],
          ['Effective', '/ɪˈfektɪv/', 'Hiệu quả', 'Short daily sessions are super effective.', 'Học ngắn mỗi ngày cực kỳ hiệu quả.'],
          ['Articulate', '/ɑːrˈtɪkjələt/', 'Diễn đạt sắc sảo', 'Practice helps you sound articulate.', 'Luyện tập giúp bạn diễn đạt sắc sảo hơn.'],
        ],
        sentences: [
          { en: 'Short daily sessions are super effective', vi: 'Những buổi học ngắn mỗi ngày cực kỳ hiệu quả', distractors: ['long', 'rare', 'boring'] },
          { en: 'Let me highlight three key benefits', vi: 'Để tôi nhấn mạnh ba lợi ích chính', distractors: ['hide', 'zero', 'problems'] },
        ],
      },
      {
        title: 'Kết nối toàn cầu & Tự tin',
        subtitle: 'Nói chuyện tự nhiên với bạn bè năm châu',
        xp: 50, gems: 40,
        words: [
          ['Culture', '/ˈkʌltʃər/', 'Văn hóa', 'Learning languages connects cultures.', 'Học ngoại ngữ kết nối các nền văn hóa.'],
          ['Hospitality', '/ˌhɑːspɪˈtæləti/', 'Lòng hiếu khách', 'Vietnam is famous for warm hospitality.', 'Việt Nam nổi tiếng với lòng hiếu khách nồng hậu.'],
          ['Conversation', '/ˌkɑːnvərˈseɪʃn/', 'Cuộc trò chuyện', 'Start a friendly conversation anywhere.', 'Bắt đầu cuộc trò chuyện thân thiện ở bất cứ đâu.'],
          ['Networking', '/ˈnetwɜːrkɪŋ/', 'Mở rộng mối quan hệ', 'Networking introduces amazing mentors.', 'Mở rộng kết nối mang đến những cố vấn tuyệt vời.'],
          ['Respect', '/rɪˈspekt/', 'Sự tôn trọng', 'Mutual respect builds lasting trust.', 'Tôn trọng lẫn nhau tạo niềm tin bền lâu.'],
          ['Inspire', '/ɪnˈspaɪər/', 'Truyền cảm hứng', 'Great leaders inspire people daily.', 'Lãnh đạo giỏi truyền cảm hứng mỗi ngày.'],
          ['Courage', '/ˈkɜːrɪdʒ/', 'Sự can đảm', 'Have the courage to speak out loud.', 'Hãy can đảm cất tiếng nói thật to.'],
          ['Fluent', '/ˈfluːənt/', 'Thông thạo / Lưu loát', 'One step a day makes you fluent.', 'Mỗi ngày một bước giúp bạn nói lưu loát.'],
          ['Global', '/ˈɡloʊbl/', 'Toàn cầu', 'Join a global community of learners.', 'Gia nhập cộng đồng người học toàn cầu.'],
          ['Unstoppable', '/ʌnˈstɑːpəbl/', 'Không thể cản bước', 'With daily practice, you are unstoppable!', 'Luyện tập mỗi ngày, bạn sẽ không thể bị cản bước!'],
        ],
        sentences: [
          { en: 'Have the courage to speak out loud', vi: 'Hãy can đảm nói thật to thành tiếng', distractors: ['quiet', 'fear', 'hide'] },
          { en: 'Learning languages connects different cultures', vi: 'Học ngoại ngữ kết nối các nền văn hóa khác nhau', distractors: ['breaks', 'stops', 'walls'] },
        ],
      },
    ],
  },
];
