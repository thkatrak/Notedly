import { useEffect, useMemo, useState } from 'react'

const COLORS = ['yellow', 'pink', 'mint', 'blue', 'purple', 'white']
const STORAGE_KEY = 'notedly-notes-v1'

const starterNotes = [
  {
    id: 'welcome',
    title: 'Welcome to Notedly',
    body: 'Capture ideas, plan your day, and keep everything organized in one place.',
    checklist: [
      { id: 'welcome-1', text: 'Create your first note', checked: true },
      { id: 'welcome-2', text: 'Add a checklist item', checked: false },
    ],
    tags: ['Getting started'],
    color: 'yellow',
    pinned: true,
    archived: false,
    expiresAt: '',
    updatedAt: Date.now(),
  },
]

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`

function App() {
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : starterNotes
    } catch {
      return starterNotes
    }
  })
  const [activeView, setActiveView] = useState('notes')
  const [search, setSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [layout, setLayout] = useState('grid')
  const [editor, setEditor] = useState(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const tags = useMemo(() => {
    const counts = {}
    notes.forEach((note) => {
      note.tags?.forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1
      })
    })
    return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))
  }, [notes])

  const visibleNotes = useMemo(() => {
    const now = Date.now()
    return notes
      .filter((note) => {
        if (activeView === 'archive') return note.archived
        if (activeView === 'pinned') return note.pinned && !note.archived
        if (activeView === 'expired') {
          return note.expiresAt && new Date(note.expiresAt).getTime() <= now
        }
        if (activeView === 'tags') return selectedTag ? note.tags?.includes(selectedTag) : true
        return !note.archived
      })
      .filter((note) => {
        if (activeView === 'expired') return true
        if (note.expiresAt && new Date(note.expiresAt).getTime() <= now) return false
        return true
      })
      .filter((note) => {
        const haystack = `${note.title} ${note.body} ${note.tags?.join(' ') || ''} ${note.checklist?.map((item) => item.text).join(' ') || ''}`.toLowerCase()
        return haystack.includes(search.toLowerCase())
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
  }, [notes, activeView, search, selectedTag])

  const openNewNote = () => {
    setEditor({
      id: makeId(),
      title: '',
      body: '',
      checklist: [],
      tags: [],
      color: 'yellow',
      pinned: false,
      archived: false,
      expiresAt: '',
      updatedAt: Date.now(),
      isNew: true,
    })
  }

  const saveNote = () => {
    if (!editor.title.trim() && !editor.body.trim() && editor.checklist.length === 0) {
      setEditor(null)
      return
    }

    const isNew = Boolean(editor.isNew)
    const saved = {
      ...editor,
      title: editor.title.trim() || 'Untitled note',
      tags: editor.tags.filter(Boolean),
      updatedAt: Date.now(),
    }
    delete saved.isNew

    setNotes((current) => {
      const exists = current.some((note) => note.id === saved.id)
      return exists
        ? current.map((note) => (note.id === saved.id ? saved : note))
        : [saved, ...current]
    })
    setEditor(null)
    setToast(isNew ? 'Note created' : 'Note saved')
  }

  const updateNote = (id, patch, message) => {
    setNotes((current) =>
      current.map((note) => (note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note)),
    )
    if (message) setToast(message)
  }

  const deleteNote = (id) => {
    setNotes((current) => current.filter((note) => note.id !== id))
    setEditor(null)
    setToast('Note deleted')
  }

  const duplicateNote = (note) => {
    setNotes((current) => [
      { ...note, id: makeId(), title: `${note.title} copy`, pinned: false, updatedAt: Date.now() },
      ...current,
    ])
    setToast('Note duplicated')
  }

  const addEditorChecklistItem = () => {
    setEditor((current) => ({
      ...current,
      checklist: [...current.checklist, { id: makeId(), text: '', checked: false }],
    }))
  }

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'notedly-notes.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  const importNotes = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result)
        if (!Array.isArray(imported)) throw new Error('Invalid notes file')
        setNotes((current) => [...imported, ...current])
        setToast(`${imported.length} notes imported`)
      } catch {
        setToast('Could not import this file')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const chooseView = (view) => {
    setActiveView(view)
    setSelectedTag('')
    setMobileMenu(false)
  }

  const viewTitle = activeView === 'notes'
    ? 'All notes'
    : activeView === 'pinned'
      ? 'Pinned'
      : activeView === 'archive'
        ? 'Archive'
        : activeView === 'expired'
          ? 'Expired'
          : `Tag: ${selectedTag || 'All'}`

  return (
    <div className="app-shell">
      {mobileMenu && <button className="menu-backdrop" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">N</div>
          <span>Notedly</span>
        </div>

        <button className="new-note-button" onClick={openNewNote}>
          <span className="plus">+</span>
          New note
        </button>

        <nav className="nav-list" aria-label="Notes navigation">
          <button className={activeView === 'notes' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('notes')}>
            <span className="nav-icon">▤</span>
            <span>All notes</span>
            <span className="nav-count">{notes.filter((note) => !note.archived).length}</span>
          </button>
          <button className={activeView === 'pinned' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('pinned')}>
            <span className="nav-icon">⌖</span>
            <span>Pinned</span>
          </button>
          <button className={activeView === 'archive' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('archive')}>
            <span className="nav-icon">▣</span>
            <span>Archive</span>
          </button>
          <button className={activeView === 'expired' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('expired')}>
            <span className="nav-icon">◷</span>
            <span>Expired</span>
          </button>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-label">Tags</div>
          {tags.map(([tag, count]) => (
            <button
              key={tag}
              className={activeView === 'tags' && selectedTag === tag ? 'tag-nav active' : 'tag-nav'}
              onClick={() => {
                setActiveView('tags')
                setSelectedTag(tag)
                setMobileMenu(false)
              }}
            >
              <span className="tag-dot" />
              <span>{tag}</span>
              <span className="nav-count">{count}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-actions">
            <button onClick={exportNotes}>Export</button>
            <label>
              Import
              <input type="file" accept=".json,application/json" onChange={importNotes} />
            </label>
          </div>
          <p>Developer: thkatrak</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}>☰</button>
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search notes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && <button aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
          </div>
          <div className="view-actions">
            <button className={layout === 'grid' ? 'icon-button active' : 'icon-button'} aria-label="Grid view" onClick={() => setLayout('grid')}>▦</button>
            <button className={layout === 'list' ? 'icon-button active' : 'icon-button'} aria-label="List view" onClick={() => setLayout('list')}>☷</button>
          </div>
        </header>

        <section className="workspace">
          <div className="workspace-heading">
            <div>
              <p className="eyebrow">Workspace</p>
              <h1>{viewTitle}</h1>
            </div>
            <span className="note-total">{visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'}</span>
          </div>

          {visibleNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✎</div>
              <h2>No notes here</h2>
              <p>Create a note or change your search to find what you're looking for.</p>
              <button onClick={openNewNote}>Create a note</button>
            </div>
          ) : (
            <div className={`notes-grid ${layout === 'list' ? 'list-layout' : ''}`}>
              {visibleNotes.map((note) => {
                const checked = note.checklist?.filter((item) => item.checked).length || 0
                const total = note.checklist?.length || 0
                const expired = note.expiresAt && new Date(note.expiresAt).getTime() <= Date.now()
                return (
                  <article
                    key={note.id}
                    className={`note-card note-${note.color || 'white'} ${expired ? 'expired-card' : ''}`}
                    onClick={() => setEditor({ ...note })}
                  >
                    <div className="note-card-top">
                      {note.tags?.[0] && <span className="note-tag">{note.tags[0]}</span>}
                      <button
                        className={`pin-button ${note.pinned ? 'pinned' : ''}`}
                        aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                        onClick={(event) => {
                          event.stopPropagation()
                          updateNote(note.id, { pinned: !note.pinned }, note.pinned ? 'Note unpinned' : 'Note pinned')
                        }}
                      >
                        ⌖
                      </button>
                    </div>
                    <h2>{note.title}</h2>
                    {note.body && <p className="note-body">{note.body}</p>}
                    {total > 0 && (
                      <div className="checklist-preview">
                        <div className="checklist-progress">
                          <span style={{ width: `${(checked / total) * 100}%` }} />
                        </div>
                        <small>{checked}/{total} completed</small>
                      </div>
                    )}
                    {note.tags?.length > 1 && (
                      <div className="tag-row">
                        {note.tags.slice(1).map((tag) => <span key={tag}>#{tag}</span>)}
                      </div>
                    )}
                    <footer className="note-footer">
                      <span>{expired ? 'Expired' : note.expiresAt ? `Expires ${new Date(note.expiresAt).toLocaleDateString()}` : 'No expiry'}</span>
                      <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                    </footer>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>

      {editor && (
        <div className="editor-overlay" role="dialog" aria-modal="true">
          <div className={`editor-panel note-${editor.color || 'white'}`}>
            <header className="editor-header">
              <button className="close-button" aria-label="Close editor" onClick={() => setEditor(null)}>×</button>
              <div className="editor-actions">
                <button
                  className={editor.pinned ? 'editor-tool active' : 'editor-tool'}
                  title={editor.pinned ? 'Unpin' : 'Pin'}
                  onClick={() => setEditor({ ...editor, pinned: !editor.pinned })}
                >⌖</button>
                <button
                  className="editor-tool"
                  title="Duplicate"
                  onClick={() => {
                    duplicateNote(editor)
                    setEditor(null)
                  }}
                >⧉</button>
                <button
                  className="editor-tool"
                  title={editor.archived ? 'Restore' : 'Archive'}
                  onClick={() => setEditor({ ...editor, archived: !editor.archived })}
                >▣</button>
                <button
                  className="editor-tool delete"
                  title="Delete"
                  onClick={() => deleteNote(editor.id)}
                >⌫</button>
              </div>
              <button className="save-button" onClick={saveNote}>Save</button>
            </header>

            <div className="editor-content">
              <input
                className="title-input"
                type="text"
                placeholder="Note title"
                value={editor.title}
                onChange={(event) => setEditor({ ...editor, title: event.target.value })}
                autoFocus
              />
              <textarea
                className="body-input"
                placeholder="Start writing..."
                value={editor.body}
                onChange={(event) => setEditor({ ...editor, body: event.target.value })}
              />

              <div className="editor-section">
                <div className="section-heading">
                  <span>Checklist</span>
                  <button onClick={addEditorChecklistItem}>+ Add item</button>
                </div>
                <div className="editor-checklist">
                  {editor.checklist.map((item) => (
                    <div className="checklist-row" key={item.id}>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => setEditor({
                          ...editor,
                          checklist: editor.checklist.map((current) =>
                            current.id === item.id ? { ...current, checked: !current.checked } : current),
                        })}
                      />
                      <input
                        type="text"
                        placeholder="Checklist item"
                        value={item.text}
                        className={item.checked ? 'completed' : ''}
                        onChange={(event) => setEditor({
                          ...editor,
                          checklist: editor.checklist.map((current) =>
                            current.id === item.id ? { ...current, text: event.target.value } : current),
                        })}
                      />
                      <button
                        aria-label="Remove checklist item"
                        onClick={() => setEditor({
                          ...editor,
                          checklist: editor.checklist.filter((current) => current.id !== item.id),
                        })}
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="editor-options">
                <label>
                  <span>Tags</span>
                  <input
                    type="text"
                    placeholder="Work, Ideas"
                    value={editor.tags.join(', ')}
                    onChange={(event) => setEditor({
                      ...editor,
                      tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean),
                    })}
                  />
                </label>
                <label>
                  <span>Expires on</span>
                  <input
                    type="datetime-local"
                    value={editor.expiresAt}
                    onChange={(event) => setEditor({ ...editor, expiresAt: event.target.value })}
                  />
                </label>
              </div>

              <div className="color-picker">
                <span>Color</span>
                <div>
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      className={`color-swatch swatch-${color} ${editor.color === color ? 'selected' : ''}`}
                      aria-label={`${color} note`}
                      onClick={() => setEditor({ ...editor, color })}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
