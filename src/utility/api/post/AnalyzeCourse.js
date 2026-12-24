import axios from 'axios'

const AI_URL = '/ai/v1/chat/completions'
const DEFAULT_SYSTEM = 'تو تحلیلگر دوره‌های آموزشی هستی. فارسی، کوتاه و مرتب جواب بده.'

export const postAnalyzeCourse = (prompt, system = DEFAULT_SYSTEM) =>
  axios.post(
    AI_URL,
    {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt }
      ]
    },
    {
      timeout: 60000,
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_AI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  )