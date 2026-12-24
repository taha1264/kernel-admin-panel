// ** React Imports
import { useEffect, useRef } from 'react'

// ** Editor.js
import toast from 'react-hot-toast'
import EditorJS from '@editorjs/editorjs'
import Header from '@editorjs/header'
import List from '@editorjs/list'

const hasBlocks = data => !!data && Array.isArray(data.blocks) && data.blocks.length > 0

const NewsEditor = ({ value, onChange }) => {
  const wrapperRef = useRef(null)
  const editorRef = useRef(null)
  const readyRef = useRef(false)

  const lastEmittedRef = useRef(null)
  const valueRef = useRef(value)
  const onChangeRef = useRef(onChange)

  valueRef.current = value
  onChangeRef.current = onChange

  useEffect(() => {
    const holder = document.createElement('div')
    wrapperRef.current.appendChild(holder)

    const editor = new EditorJS({
      holder,
      data: hasBlocks(valueRef.current) ? valueRef.current : undefined,
      placeholder: 'توضیحات مقاله را وارد کنید',
      tools: {
        header: Header,
        list: List
      },
      async onChange(api) {
        try {
          const data = await api.saver.save()
          lastEmittedRef.current = data
          onChangeRef.current?.(data)
        } catch (err) {
          toast.error('ذخیره‌ی توضیحات انجام نشد، دوباره تلاش کنید')
        }
      }
    })

    editorRef.current = editor
    readyRef.current = false

    editor.isReady
      .then(() => {
        if (editorRef.current !== editor) return
        readyRef.current = true

        const current = valueRef.current
        if (hasBlocks(current) && current !== lastEmittedRef.current) {
          lastEmittedRef.current = current
          editor.render(current).catch(() => {})
        }
      })
      .catch(() => {})

    return () => {
      editorRef.current = null
      readyRef.current = false
      editor.isReady
        .then(() => editor.destroy())
        .catch(() => {})
        .finally(() => holder.remove())
    }
  }, [])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor || !readyRef.current) return
    if (!hasBlocks(value) || value === lastEmittedRef.current) return

    lastEmittedRef.current = value
    editor.render(value).catch(() => {})
  }, [value])

  return (
    <div
      ref={wrapperRef}
      style={{
        minHeight: 300,
        border: '1px solid #d8d6de',
        borderRadius: 6,
        padding: '12px 16px'
      }}
    />
  )
}

export default NewsEditor
