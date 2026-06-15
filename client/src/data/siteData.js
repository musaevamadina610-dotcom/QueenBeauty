// Specialist images
export const SPECIALISTS = [
  {
    id: 1,
    name: 'Алисон Леман',
    role: 'Мастер по волосам',
    rating: 4.8,
    reviews: 124,
    experience: 6,
    tags: ['Стрижка', 'Окрашивание', 'Укладка'],
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCd_QCOEnNZ7SUxcvPDKjEB503yCxBqDBNNmEy11SQzX9e7SIBJ9QIpsStL-pwkBkb3-v2aVvZBd3RyRyqA7TNrwL_FzyHeXtuWSyE1lt8zP5AKYkJfVixehNHGjHv6SABBVg6tZlR8BubpuGp4jWPtyaQsyWZzonsBD8iH8EcMqWN38mgSzPDWOpP4Th4xqxTiHWIofuYBMqcpwqRu6jaKa0j9tfHcxdF81nWT-LYer8FeyXydrdrn8A3nygPOBRRrNUqdjQQ7IL_9',
  },
  {
    id: 2,
    name: 'Кара Свит',
    role: 'Специалист по уходу за кожей',
    rating: 5.0,
    reviews: 208,
    experience: 8,
    tags: ['Маникюр', 'Nail Art', 'Педикюр'],
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC_E_HY6uFIso6oxs25m67BoNce_FmVQV9LQ3_AKEShlZfepk22wLMVpYNXMCOP7zP8K3v8cSJCcjIy68TvX-w2xKKGgGX7AXBp29BezWW-ghKUUr_kbupy1pfEFTLcPj_8_g2V_-azhqLThI8358tvcfmdodGkVBN2SHn-3LqRmQUitULoBsYEFK9jYvtjJSucaYwTctU3xlvKg_7CPaKqHGu4LQd7xZwOi7nmO9misPc8ehq32hpYM0ZyRnHFPn4BOk9p3gq1veAB',
  },
  {
    id: 3,
    name: 'Тоня Жей',
    role: 'Визажист-профессионал',
    rating: 4.9,
    reviews: 189,
    experience: 7,
    tags: ['Макияж', 'Брови', 'Свадебный'],
    img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWoXj6JgFpSU4GJQd0YhR3m_UnuKDvO-5Hnq7vrai62p4d74yH5LyNiUpz39UANevh3hPWMd2Z9LLKnnsZDx2Mi03HZSpvFhfy9gSJcIcfUbvF586PSQe-4dIQzmWh_5MA4lmAD4fa7e-_FnMJn2tnoC8sRzWzazvBNPed9RZ5sh7VGM5-EhxMN_bkvoVgqHP9G-XPqzib75S7yMIzUUQZuPoYmTcDcv6lT-7oNiBwH_NSjzMKtpq2xBfH8Xc6x2jvrYLFQ1JcxJiJ',
  },
]

export const SERVICES = [
  { id:1, title:'Стрижка и укладка',       cat:'hair',   icon:'content_cut',                duration:'60 мин',  price:'от 4 000 ₸', gradient:'from-rose-300 via-pink-200 to-fuchsia-200' },
  { id:2, title:'Окрашивание',             cat:'hair',   icon:'color_lens',                 duration:'120 мин', price:'от 8 000 ₸', gradient:'from-rose-300 via-fuchsia-300 to-purple-200' },
  { id:3, title:'Кератиновое выпрямление', cat:'hair',   icon:'dry',                        duration:'180 мин', price:'от 15 000 ₸',gradient:'from-amber-200 via-orange-200 to-rose-200' },
  { id:4, title:'Маникюр с покрытием',     cat:'nails',  icon:'clean_hands',                duration:'75 мин',  price:'от 3 500 ₸', gradient:'from-red-200 via-rose-200 to-pink-100' },
  { id:5, title:'Nail Art дизайн',         cat:'nails',  icon:'brush',                      duration:'90 мин',  price:'от 5 000 ₸', gradient:'from-purple-200 via-violet-200 to-indigo-100' },
  { id:6, title:'Вечерний макияж',         cat:'makeup', icon:'face_retouching_natural',    duration:'60 мин',  price:'от 6 000 ₸', gradient:'from-fuchsia-200 via-pink-200 to-rose-100' },
  { id:7, title:'Массаж тела',             cat:'spa',    icon:'spa',                        duration:'90 мин',  price:'от 7 000 ₸', gradient:'from-teal-200 via-emerald-100 to-cyan-100' },
  { id:8, title:'Уход за лицом',           cat:'spa',    icon:'self_improvement',           duration:'60 мин',  price:'от 5 500 ₸', gradient:'from-blue-200 via-indigo-100 to-purple-100' },
  { id:9, title:'Оформление бровей',       cat:'brows',  icon:'lens_blur',                  duration:'45 мин',  price:'от 2 500 ₸', gradient:'from-yellow-200 via-amber-100 to-orange-100' },
]

export const SERVICE_CATEGORIES = [
  { key: 'all',    label: 'Все' },
  { key: 'hair',   label: 'Волосы' },
  { key: 'nails',  label: 'Маникюр' },
  { key: 'makeup', label: 'Макияж' },
  { key: 'spa',    label: 'Спа' },
  { key: 'brows',  label: 'Брови' },
]

export const HOME_SERVICES = [
  { icon: 'content_cut',             label: 'Волосы'  },
  { icon: 'spa',                     label: 'Спа'     },
  { icon: 'face_retouching_natural', label: 'Макияж'  },
  { icon: 'clean_hands',             label: 'Маникюр' },
  { icon: 'lens_blur',               label: 'Брови'   },
  { icon: 'auto_awesome',            label: 'Всё'     },
]

export const USER_AVATAR = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKb4cX4TsmHIyP9kBfcQZm-wbW9XNetvDwrLTkxmBrn66Ceev0rYATJ5_gid15rlzKG_WFpZqGUP43TsUd_IYcJM-JDmxD48hrRTKNMuSIJIb8hWRNFbThS7FK1jx0tWXSZLqjuEcdjrAFOccmCu6nonQE5aJ6DhEXg7racEa1oLbjWfZzj-Y3ip_XvxqEW71ttFTL9qwrxwjZ289RDKutEBlDE0ydKMC0QreZ4XlGTNitbgjFRCEP5rTZWOltgTCf_NVQk_Y7Yqnt'
