// ** React Imports
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

// ** Editor.js
import toast from 'react-hot-toast'
import EditorJS from '@editorjs/editorjs'
import Header from '@editorjs/header'
import List from '@editorjs/list'

const CourseEditor = forwardRef(({ value, onChange }, ref) => {
  const holderRef = useRef(null)
  const editorRef = useRef(null)

  useImperativeHandle(ref, () => ({
    async setData(data) {
      await editorRef.current.isReady
      await editorRef.current.render(data)
      onChange(await editorRef.current.save())
    }
  }))

  useEffect(() => {
    if (editorRef.current) return

    const editor = new EditorJS({
      holder: holderRef.current,
      data: value || undefined,
      placeholder: 'توضیحات دوره را وارد کنید',
      tools: {
        header: Header,
        list: List
      },
      async onChange(api) {
        try {
          const data = await api.saver.save()
          onChange(data)
        } catch (err) {
          toast.error('ذخیره‌ی توضیحات انجام نشد، دوباره تلاش کنید')
        }
      }
    })

    editorRef.current = editor

    return () => {
      editor.isReady.then(() => editor.destroy()).catch(() => {})
      editorRef.current = null
    }
  }, [])

  return (
    <div
      ref={holderRef}
      style={{
        minHeight: 300,
        border: '1px solid #d8d6de',
        borderRadius: 6,
        padding: '12px 16px'
      }}
    />
  )
})

export default CourseEditor