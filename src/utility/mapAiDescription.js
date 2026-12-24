export const DESCRIPTION_SYSTEM = 'تو نویسنده توضیحات دوره‌های آموزشی هستی. فقط یک JSON معتبر برگردان.'

export const buildDescriptionPrompt = ({ title, shortDescription, price, capacity, sessionCount }) => `
برای دوره آموزشی زیر یک توضیحات کامل و جذاب به فارسی بنویس.
- عنوان: ${title}
- توضیح کوتاه: ${shortDescription || 'ندارد'}
- هزینه: ${price || 'نامشخص'}
- ظرفیت: ${capacity || 'نامشخص'}
- تعداد جلسات: ${sessionCount || 'نامشخص'}

چیزی که نمی‌دانی (مثل نام مدرس) را از خودت نساز.
فقط یک JSON معتبر و بدون هیچ متن اضافه، با همین ساختار برگردان:
{"intro": "یک پاراگراف معرفی", "sections": [{"title": "عنوان بخش", "items": ["مورد اول", "مورد دوم"]}]}
بین ۳ تا ۴ بخش بنویس، مثل: این دوره چیست، سرفصل‌ها، مخاطبان دوره، پیش‌نیازها.
`

const cleanJson = text => text.replace(/```json|```/g, '').trim()

export const mapAiDescription = text => {
  let result

  try {
    result = JSON.parse(cleanJson(text))
  } catch {
    throw new Error('پاسخ هوش مصنوعی قابل خواندن نبود، دوباره تلاش کنید')
  }

  const sections = Array.isArray(result?.sections) ? result.sections : []
  const blocks = []

  if (result?.intro) blocks.push({ type: 'paragraph', data: { text: result.intro } })

  sections.forEach(section => {
    blocks.push({ type: 'header', data: { text: section.title, level: 3 } })
    blocks.push({ type: 'list', data: { style: 'unordered', items: section.items || [] } })
  })

  if (!blocks.length) throw new Error('هوش مصنوعی توضیحاتی نساخت، دوباره تلاش کنید')

  return { blocks }
}