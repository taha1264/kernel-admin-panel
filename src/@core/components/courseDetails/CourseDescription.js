const ALLOWED_TAGS = ['B', 'I', 'U', 'A', 'BR', 'MARK', 'CODE', 'STRONG', 'EM']

const sanitize = html => {
  const doc = new DOMParser().parseFromString(`<div>${String(html ?? '')}</div>`, 'text/html')
  const root = doc.body.firstChild

  root.querySelectorAll('*').forEach(el => {
    if (!ALLOWED_TAGS.includes(el.tagName)) {
      el.replaceWith(...el.childNodes)
      return
    }

    ;[...el.attributes].forEach(attr => {
      const isSafeLink = el.tagName === 'A' && attr.name === 'href' && !/^\s*javascript:/i.test(attr.value)
      if (!isSafeLink) el.removeAttribute(attr.name)
    })

    if (el.tagName === 'A') el.setAttribute('rel', 'noreferrer noopener')
  })

  return root.innerHTML
}

const parseDescription = raw => {
  if (!raw) return null
  if (typeof raw === 'object') return raw
  try {
    const parsed = JSON.parse(raw)
    return typeof parsed === 'string' ? JSON.parse(parsed) : parsed
  } catch {
    return null
  }
}

const Html = ({ html, as: Tag = 'span', ...rest }) => (
  <Tag {...rest} dangerouslySetInnerHTML={{ __html: sanitize(html) }} />
)

const renderBlock = (block, index) => {
  const type = block?.type
  const data = block?.data ?? {}

  switch (type) {
    case 'header': {
      const level = Math.min(Math.max(data.level || 2, 1), 6)
      return <Html key={index} as={`h${level}`} className='mt-2 mb-1' html={data.text} />
    }

    case 'paragraph':
      return <Html key={index} as='p' className='mb-1' html={data.text} />

    case 'list': {
      const ListTag = data.style === 'ordered' ? 'ol' : 'ul'
      return (
        <ListTag key={index} className='mb-2'>
          {(data.items || []).map((item, i) => (
            <Html key={i} as='li' className='mb-50' html={typeof item === 'string' ? item : item?.content} />
          ))}
        </ListTag>
      )
    }

    case 'delimiter':
      return <hr key={index} />

    case 'warning':
    case 'alert':
    case 'callout':
    case 'note':
    case 'quote': {
      const body = data.message || data.text || data.caption
      if (!body && !data.title) return null
      return (
        <div key={index} className='course-callout'>
          {data.title && <Html as='span' className='course-callout-title' html={data.title} />}
          {body && <Html as='span' html={body} />}
        </div>
      )
    }

    default: {
      const text = data.text || data.message
      return text ? <Html key={index} as='p' html={text} /> : null
    }
  }
}

const CourseDescription = ({ value }) => {
  const parsed = parseDescription(value)

  if (parsed?.blocks?.length) return parsed.blocks.map(renderBlock)

  if (typeof value === 'string' && value.trim() && !parsed) return <p>{value}</p>

  return <p className='text-muted'>توضیحاتی برای این دوره ثبت نشده است</p>
}

export default CourseDescription
