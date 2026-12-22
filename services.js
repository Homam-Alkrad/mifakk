window.SERVICES = {
  plumbing: { n: ['السباكة', 'Plumbing'], sys: ['شبكة المياه والصرف', 'Water and drainage'], d: ['كشف التسريب، وتبديل الخلاطات، وصيانة السخانات، وتسليك الصرف', 'Leak detection, mixer replacement, water heaters, blocked drains'], p: 10, time: ['45 إلى 90 دقيقة', '45 to 90 minutes'], ad: ['سبّاك إلى منزلك في اليوم نفسه', 'A plumber at your home the same day'] },
  electric: { n: ['الكهرباء', 'Electrical'], sys: ['دوائر الإنارة ولوحة التوزيع', 'Lighting circuits and panel'], d: ['الأعطال المفاجئة، وقواطع اللوحة، والمقابس، والإنارة', 'Sudden faults, panel breakers, sockets, lighting'], p: 10, time: ['30 إلى 60 دقيقة', '30 to 60 minutes'], ad: ['كهربائي إلى منزلك في اليوم نفسه', 'An electrician at your home the same day'] },
  ac: { n: ['التكييف', 'Air conditioning'], sys: ['الوحدات الداخلية والخارجية', 'Indoor and outdoor units'], d: ['التنظيف الدوري، وتعبئة الغاز، والتركيب، ومعالجة الصوت والتنقيط', 'Regular cleaning, gas refill, installation, noise and drips'], p: 15, time: ['60 إلى 120 دقيقة', '60 to 120 minutes'], ad: ['صيانة المكيف في اليوم نفسه', 'Air conditioner service the same day'] },
  carpentry: { n: ['النجارة', 'Carpentry'], sys: ['الأبواب والخزائن', 'Doors and cabinets'], d: ['ضبط الأبواب، وتبديل الأقفال، وصيانة الخزائن، وتركيب الأثاث', 'Door adjustment, lock replacement, cabinet repair, furniture assembly'], p: 12, time: ['45 إلى 120 دقيقة', '45 to 120 minutes'], ad: ['نجّار إلى منزلك في اليوم نفسه', 'A carpenter at your home the same day'] }
};

// الحملات: الرمز في الرابط، والمنصة، والخدمة، والاسم، ثم أرقام مولّدة للبيانات التجريبية
// [زيارات يوميًا، تكلفة الضغطة، نسبة الطلب، نسبة الإنجاز، قيمة العمل]
window.CAMPAIGNS = [
  { c: 'plumber-emergency', src: 'google', s: 'plumbing', n: ['سباكة طارئة', 'Emergency plumbing'], mix: [14, .32, .13, .64, 25] },
  { c: 'home-electrician', src: 'google', s: 'electric', n: ['كهرباء المنازل', 'Home electrical'], mix: [9, .30, .09, .6, 28] },
  { c: 'ac-service', src: 'google', s: 'ac', n: ['صيانة المكيفات', 'AC service'], mix: [11, .38, .1, .58, 42] },
  { c: 'door-carpenter', src: 'google', s: 'carpentry', n: ['نجارة الأبواب', 'Door carpentry'], mix: [7, .36, .03, .4, 20] },
  { c: 'ac-before-after', src: 'instagram', s: 'ac', n: ['تنظيف المكيف بالصور', 'AC cleaning in photos'], mix: [16, .14, .035, .5, 40] },
  { c: 'home-tips-video', src: 'tiktok', s: 'electric', n: ['فيديو نصائح الكهرباء', 'Electrical tips video'], mix: [22, .07, .014, .4, 26] },
  { c: 'doors-offer', src: 'snapchat', s: 'carpentry', n: ['عرض الأبواب', 'Doors offer'], mix: [13, .11, .016, .3, 20] }
];
window.PLATFORMS = { google: ['جوجل', 'Google'], facebook: ['فيسبوك', 'Facebook'], instagram: ['إنستغرام', 'Instagram'], tiktok: ['تيك توك', 'TikTok'], snapchat: ['سناب شات', 'Snapchat'] };
