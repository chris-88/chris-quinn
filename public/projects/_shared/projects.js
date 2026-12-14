/*
 * chrisquinn.ie /projects/: the behaviour every project page shares. No framework, no build step.
 *
 * What it does, each part switched on by markup alone:
 *   - Contents:   <nav class="pj-toc" data-toc> with links to ids on the page. Toggles on phones,
 *                 marks the section in view, opens a closed <details> a link points into.
 *   - Filters:    <div data-filter="surface"> with <button data-value="..."> (data-value="all" for
 *                 everything). Hides [data-surface] items that do not match; items may list
 *                 several surfaces separated by spaces. Empty lists show their [data-empty] line.
 *   - Carousels:  <div data-journeys data-src="screens.json" data-expected='[{"id","title"}]'>.
 *                 Draws one swipeable carousel per journey from the json; a journey in
 *                 data-expected that has no screens yet shows a "not captured yet" box.
 *   - Comments:   any element with data-comment-target="<target>" can carry comments. Add
 *                 data-comment-xy to let a comment sit on a point in it. A button with
 *                 data-comment-for="<target>" starts a comment; an element with
 *                 data-comment-list="<prefix>" lists the comments whose target is that prefix or
 *                 starts with "<prefix>/". Storage contract: docs/projects.md.
 *                 Shortcuts: data-commentable on an item with an id (target "<doc>/<id>", no
 *                 point); data-comment-section="<target>" on a section whose
 *                 [data-comment-surface] child takes comments on a point. Both add the button
 *                 and the list themselves.
 *
 * The page names its project and document on <body data-project="q3" data-doc="design">.
 */
;(() => {
  'use strict'

  /* Projects with a comments backend. The key is each backend's public anon key (safe in a
     browser by design: every row is guarded by row level security; only a signed-in staff admin
     can read or write comments). Never put any other key here. */
  const BACKENDS = {
    q3: {
      url: 'https://api.chrisquinn.ie/q3-interiors',
      anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk1MTczNzY4LCJleHAiOjIxMTA1MzM3Njh9.SR_E56fdDQmTBzZFAG5agbiwXpSQVjtF9I_yuVPvCd8',
    },
  }
  // 62 Lower has its own backend. Its hub page (62lower/hub.js) also reads its decisions and
  // activity through window.Projects.api, signed in as an administrator.
  BACKENDS['62lower'] = {
    url: 'https://api.chrisquinn.ie/62lower',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk3MjUwNjcwLCJleHAiOjIxMTI2MTA2NzB9.WPIQ8HevWMShp8FFJSz6ujfQ-RaFKNCSXMzPUaIm5VE',
  }

  const $ = (sel, root = document) => root.querySelector(sel)
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue
      if (k === 'class') node.className = v
      else if (k === 'text') node.textContent = v
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v)
      else node.setAttribute(k, v === true ? '' : String(v))
    }
    for (const c of children.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue
      node.append(c instanceof Node ? c : document.createTextNode(String(c)))
    }
    return node
  }

  /* Status line ---------------------------------------------------------------------------- */
  let statusTimer = 0
  function say(message, tone = 'info') {
    let box = $('#pj-status')
    if (!box) {
      box = el('div', { id: 'pj-status', class: 'pj-status', role: 'status', 'aria-live': 'polite' })
      document.body.append(box)
    }
    box.dataset.tone = tone
    box.textContent = message
    window.clearTimeout(statusTimer)
    statusTimer = window.setTimeout(() => (box.textContent = ''), tone === 'error' ? 9000 : 4000)
  }

  /* Contents ------------------------------------------------------------------------------- */
  function openTo(id) {
    const target = id && document.getElementById(id)
    if (!target) return
    let node = target
    while (node) {
      if (node.tagName === 'DETAILS' && !node.open) node.open = true
      node = node.parentElement
    }
  }

  function initToc() {
    const toc = $('[data-toc]')
    if (toc) {
      const toggle = $('.pj-toc-toggle', toc)
      const current = $('.pj-toc-current', toc)
      const links = $$('a[href^="#"]', toc)
      const close = () => {
        toc.removeAttribute('data-open')
        toggle?.setAttribute('aria-expanded', 'false')
      }
      toggle?.addEventListener('click', () => {
        const open = toc.hasAttribute('data-open')
        if (open) close()
        else {
          toc.setAttribute('data-open', '')
          toggle.setAttribute('aria-expanded', 'true')
        }
      })
      toc.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && toc.hasAttribute('data-open')) {
          close()
          toggle?.focus()
        }
      })
      // Open any fold around the target and close the phone list first, then scroll, so the
      // page does not move under the scroll.
      links.forEach((a) =>
        a.addEventListener('click', (e) => {
          const id = a.getAttribute('href').slice(1)
          const target = document.getElementById(id)
          if (!target) return
          e.preventDefault()
          openTo(id)
          close()
          history.replaceState(null, '', `#${id}`)
          requestAnimationFrame(() =>
            target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' }),
          )
          target.setAttribute('tabindex', '-1')
          target.focus({ preventScroll: true })
        }),
      )
      const sections = links
        .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
        .filter(Boolean)
      if ('IntersectionObserver' in window && sections.length) {
        const seen = new Map()
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => seen.set(e.target.id, e.isIntersecting))
            const active = sections.find((s) => seen.get(s.id))
            if (!active) return
            links.forEach((a) => {
              const on = a.getAttribute('href') === `#${active.id}`
              if (on) {
                a.setAttribute('aria-current', 'true')
                if (current) current.textContent = a.textContent
              } else a.removeAttribute('aria-current')
            })
          },
          { rootMargin: '-80px 0px -60% 0px' },
        )
        sections.forEach((s) => io.observe(s))
      }
    }
    // Any in-page link (or an address with a hash) opens the folds around its target.
    document.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null
      if (a) openTo(a.getAttribute('href').slice(1))
    })
    if (location.hash) {
      openTo(decodeURIComponent(location.hash.slice(1)))
      const t = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      if (t) window.setTimeout(() => t.scrollIntoView(), 0)
    }
  }

  /* Filters -------------------------------------------------------------------------------- */
  function initFilters() {
    $$('[data-filter]').forEach((group) => {
      const buttons = $$('button[data-value]', group)
      const scope = group.closest('[data-filter-scope]') || document
      const items = $$('[data-surface]', scope)
      // An item matches its own surfaces; an item marked "all" matches every filter.
      const matches = (i, value) => {
        const list = i.dataset.surface.split(/\s+/)
        return value === 'all' || list.includes(value) || list.includes('all')
      }
      const counts = (value) => items.filter((i) => matches(i, value)).length
      buttons.forEach((b) => {
        const n = el('span', { class: 'pj-count', text: String(counts(b.dataset.value)) })
        b.append(n)
      })
      const apply = (value) => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)))
        items.forEach((i) => {
          i.hidden = !matches(i, value)
        })
        $$('[data-empty]', scope).forEach((empty) => {
          const list = empty.previousElementSibling
          const any = list ? $$('[data-surface]', list).some((i) => !i.hidden) : true
          empty.hidden = any
        })
        $$('[data-fold-count]', scope).forEach((c) => {
          const fold = c.closest('details')
          const shown = fold ? $$('[data-surface]', fold).filter((i) => !i.hidden).length : 0
          c.textContent = String(shown)
        })
        try {
          sessionStorage.setItem(`pj.filter.${location.pathname}`, value)
        } catch {
          /* storage may be blocked; the filter still works */
        }
      }
      buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.value)))
      let start = 'all'
      try {
        start = sessionStorage.getItem(`pj.filter.${location.pathname}`) || 'all'
      } catch {
        start = 'all'
      }
      if (!buttons.some((b) => b.dataset.value === start)) start = 'all'
      apply(start)
    })
  }

  /* Carousels ------------------------------------------------------------------------------ */
  /* One carousel over some of a journey's screens. Each slide scrolls up and down inside its
     frame (some screens are very tall); pins sit on the image, so they scroll with it. */
  function buildCarousel(journey, screens, base, titleId, kind) {
    const track = el('div', { class: 'pj-track' })
    const slides = screens.map((s, i) => {
      const target = `${journey.id}/${s.id}`
      const img = el('img', {
        src: base + s.file,
        alt: `${s.title}: ${s.note || ''}`.trim(),
        width: s.width || null,
        height: s.height || null,
        loading: i < 2 ? 'eager' : 'lazy',
        decoding: 'async',
        draggable: 'false',
      })
      const shot = el(
        'div',
        {
          class: `pj-shot${kind === 'desktop' ? ' pj-shot--desktop' : ''}`,
          style: s.width ? `max-width:${Math.min(s.width, kind === 'desktop' ? 880 : 360)}px` : null,
          'data-comment-target': target,
          'data-comment-xy': true,
          'data-comment-label': `${journey.title}: ${s.title}`,
        },
        img,
      )
      return el(
        'div',
        {
          class: 'pj-slide',
          role: 'group',
          'aria-roledescription': 'slide',
          'aria-label': `${i + 1} of ${screens.length}: ${s.title}`,
          'data-index': i,
        },
        shot,
      )
    })
    track.append(...slides)

    const pos = el('span', { class: 'pj-pos' })
    const capTitle = el('span', { class: 'pj-cap-title' })
    const capNote = el('span', { class: 'pj-cap-note' })
    const live = el('div', { class: 'pj-sr', 'aria-live': 'polite' })
    const prev = el('button', {
      class: 'pj-btn pj-nav-btn',
      type: 'button',
      'aria-label': 'Previous screen',
      text: '←',
    })
    const next = el('button', {
      class: 'pj-btn pj-nav-btn',
      type: 'button',
      'aria-label': 'Next screen',
      text: '→',
    })
    const dots = el(
      'div',
      { class: 'pj-dots' },
      screens.map((s, i) =>
        el('button', {
          class: 'pj-dot',
          type: 'button',
          'aria-label': `Go to screen ${i + 1}: ${s.title}`,
          'data-index': i,
        }),
      ),
    )
    const commentBtn = el('button', {
      class: 'pj-btn pj-btn--small pj-comment-btn',
      type: 'button',
      text: 'Comment on this screen',
    })
    const carousel = el(
      'div',
      {
        class: 'pj-carousel',
        tabindex: '0',
        role: 'region',
        'aria-roledescription': 'carousel',
        'aria-labelledby': titleId,
      },
      track,
      el(
        'div',
        { class: 'pj-carousel-bar' },
        prev,
        el('div', { class: 'pj-carousel-caption' }, pos, capTitle, capNote),
        next,
      ),
      dots,
      live,
    )

    let index = 0
    const show = (i, smooth = true) => {
      const n = Math.max(0, Math.min(screens.length - 1, i))
      const slide = slides[n]
      if (!slide) return
      track.scrollTo({
        left: slide.offsetLeft - track.offsetLeft,
        behavior: smooth && !reduceMotion() ? 'smooth' : 'auto',
      })
      setIndex(n)
    }
    const setIndex = (n) => {
      index = n
      const s = screens[n]
      pos.textContent = `${n + 1} of ${screens.length}`
      capTitle.textContent = s.title
      capNote.textContent = s.note || ''
      live.textContent = `Screen ${n + 1} of ${screens.length}: ${s.title}`
      prev.disabled = n === 0
      next.disabled = n === screens.length - 1
      $$('.pj-dot', dots).forEach((d, j) => d.setAttribute('aria-current', String(j === n)))
      commentBtn.dataset.commentFor = `${journey.id}/${s.id}`
    }
    prev.addEventListener('click', () => show(index - 1))
    next.addEventListener('click', () => show(index + 1))
    dots.addEventListener('click', (e) => {
      const d = e.target instanceof Element ? e.target.closest('.pj-dot') : null
      if (d) show(Number(d.dataset.index))
    })
    carousel.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        show(index + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        show(index - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        show(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        show(screens.length - 1)
      }
    })
    // Swipes are native scrolling with snap points; read the slide that settled in view.
    let settle = 0
    track.addEventListener(
      'scroll',
      () => {
        window.clearTimeout(settle)
        settle = window.setTimeout(() => {
          const w = track.clientWidth || 1
          const n = Math.round(track.scrollLeft / w)
          if (n !== index) setIndex(Math.max(0, Math.min(screens.length - 1, n)))
        }, 80)
      },
      { passive: true },
    )
    setIndex(0)

    return [carousel, el('div', { class: 'pj-carousel-actions' }, commentBtn)]
  }

  /* A journey: its heading and description, the phone screens, then any laptop screens in a
     second carousel, then one list of comments for the whole journey. */
  function buildJourney(journey, base) {
    const all = Array.isArray(journey.screens) ? journey.screens : []
    const phone = all.filter((s) => !s.desktop)
    const desktop = all.filter((s) => s.desktop)
    const titleId = `j-${journey.id}-title`
    const deskId = `j-${journey.id}-desktop`
    const count = desktop.length
      ? `${phone.length} phone, ${desktop.length} laptop screens`
      : `${all.length} screens`
    return el(
      'section',
      { class: 'pj-journey', id: `journey-${journey.id}`, 'data-journey': journey.id },
      el(
        'div',
        { class: 'pj-journey-head' },
        el('h3', { class: 'pj-h3', id: titleId, text: journey.title }),
        journey.surface ? el('span', { class: 'pj-chip pj-chip--surface', text: journey.surface }) : null,
        el('span', { class: 'pj-muted pj-small', text: count }),
      ),
      journey.description ? el('p', { class: 'pj-journey-desc', text: journey.description }) : null,
      journey.publicNote ? el('p', { class: 'pj-note pj-small', style: 'margin:0 0 12px', text: journey.publicNote }) : null,
      phone.length ? buildCarousel(journey, phone, base, titleId, 'phone') : null,
      desktop.length
        ? [
            el('h4', { class: 'pj-h4', id: deskId, style: 'margin:24px 0 10px', text: 'On a laptop' }),
            buildCarousel(journey, desktop, base, deskId, 'desktop'),
          ]
        : null,
      el('div', {
        class: 'pj-comments',
        'data-comment-list': journey.id,
        'data-comment-heading': 'Comments on this journey',
      }),
    )
  }

  async function initJourneys() {
    const host = $('[data-journeys]')
    if (!host) return
    let expected = []
    try {
      expected = JSON.parse(host.dataset.expected || '[]')
    } catch {
      expected = []
    }
    const src = host.dataset.src || 'screens.json'
    const base = src.includes('/') ? src.slice(0, src.lastIndexOf('/') + 1) : ''
    let journeys = []
    try {
      const res = await fetch(src, { cache: 'no-cache' })
      if (res.ok) {
        const data = await res.json()
        journeys = Array.isArray(data.journeys) ? data.journeys : []
      }
    } catch {
      journeys = []
    }
    const byId = new Map(journeys.filter((j) => j && j.id && j.screens?.length).map((j) => [j.id, j]))
    const order = [...expected.map((e) => e.id), ...[...byId.keys()].filter((id) => !expected.some((e) => e.id === id))]
    host.replaceChildren(
      ...order.map((id) => {
        const j = byId.get(id)
        if (j) return buildJourney(j, base + 'screens/')
        const e = expected.find((x) => x.id === id) || { id, title: id }
        return el(
          'section',
          { class: 'pj-journey', id: `journey-${id}`, 'data-journey': id },
          el('div', { class: 'pj-journey-head' }, el('h3', { class: 'pj-h3', text: e.title })),
          e.description ? el('p', { class: 'pj-journey-desc', text: e.description }) : null,
          el('div', { class: 'pj-placeholder' }, el('p', { text: 'Not captured yet. The screens for this journey will appear here once they are taken.' })),
        )
      }),
    )
    Comments.render()
  }

  /* Comments ------------------------------------------------------------------------------- */
  const Comments = (() => {
    const project = document.body.dataset.project
    const doc = document.body.dataset.doc
    const backend = project ? BACKENDS[project] : undefined
    const storeKey = `pj.auth.${project}`
    let session = null
    let comments = []
    let loaded = false

    const readSession = () => {
      try {
        const raw = localStorage.getItem(storeKey)
        return raw ? JSON.parse(raw) : null
      } catch {
        return null
      }
    }
    const writeSession = (s) => {
      session = s
      document.dispatchEvent(new CustomEvent('pj:auth', { detail: { signedIn: !!s } }))
      try {
        if (s) localStorage.setItem(storeKey, JSON.stringify(s))
        else localStorage.removeItem(storeKey)
      } catch {
        /* storage blocked: the session lasts for this page only */
      }
    }
    const fromToken = (data) => ({
      access: data.access_token,
      refresh: data.refresh_token,
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      email: data.user?.email || '',
    })

    class ApiError extends Error {
      constructor(kind, message) {
        super(message)
        this.kind = kind
      }
    }
    const plain = {
      401: 'Your sign-in has run out. Sign in again to comment.',
      403: 'This account cannot read or write comments. Sign in as a staff admin.',
      404: 'Comments are not switched on for this project yet.',
      network: 'Could not reach the comments service. Check your connection and try again.',
      other: 'The comments service did not answer properly. Try again in a minute.',
    }

    async function call(path, init = {}) {
      let res
      try {
        res = await fetch(backend.url + path, init)
      } catch {
        throw new ApiError('network', plain.network)
      }
      if (res.ok) {
        const text = await res.text()
        return text ? JSON.parse(text) : null
      }
      const kind = [401, 403, 404].includes(res.status) ? res.status : 'other'
      throw new ApiError(kind, plain[kind])
    }

    async function signIn(email, password) {
      const data = await call('/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: backend.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }).catch((e) => {
        if (e.kind === 401 || e.kind === 'other')
          throw new ApiError('auth', 'That email and password did not work.')
        throw e
      })
      writeSession(fromToken(data))
    }

    async function refresh() {
      if (!session?.refresh) throw new ApiError(401, plain[401])
      const data = await call('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: { apikey: backend.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh }),
      }).catch(() => {
        writeSession(null)
        throw new ApiError(401, plain[401])
      })
      writeSession({ ...fromToken(data), email: data.user?.email || session.email })
    }

    const rest = (path, init = {}) => api('/rest/v1/doc_comments' + path, init)

    /* Any signed-in call to the project's backend (path from the base URL, e.g. /rest/v1/x). */
    async function api(path, init = {}, retried = false) {
      if (!session) throw new ApiError(401, plain[401])
      if (session.expiresAt - Date.now() < 60_000) await refresh()
      try {
        return await call(path, {
          ...init,
          headers: {
            apikey: backend.anonKey,
            Authorization: `Bearer ${session.access}`,
            'Content-Type': 'application/json',
            ...(init.headers || {}),
          },
        })
      } catch (e) {
        if (e.kind === 401 && !retried) {
          await refresh()
          return api(path, init, true)
        }
        throw e
      }
    }

    const fail = (e) => {
      if (e.kind === 401) {
        writeSession(null)
        paintAuth()
      }
      say(e.message || plain.other, 'error')
    }

    async function load() {
      if (!session) {
        comments = []
        loaded = false
        render()
        return
      }
      try {
        const rows = await rest(
          `?project=eq.${encodeURIComponent(project)}&doc=eq.${encodeURIComponent(doc)}&select=*&order=created_at.asc`,
          { method: 'GET' },
        )
        comments = Array.isArray(rows) ? rows : []
        loaded = true
        render()
      } catch (e) {
        comments = []
        loaded = false
        render()
        fail(e)
      }
    }

    async function add(target, x, y, body) {
      const rows = await rest('', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ project, doc, target, x, y, body }),
      })
      const row = Array.isArray(rows) ? rows[0] : rows
      if (row && row.id) comments.push(row)
      else await load()
      render()
    }

    async function remove(id) {
      await rest(`?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })
      comments = comments.filter((c) => c.id !== id)
      render()
    }

    const inList = (prefix, target) => target === prefix || target.startsWith(prefix + '/')
    const statusWord = { open: 'Open', picked_up: 'Picked up', done: 'Done' }
    const dateText = (iso) => {
      const d = new Date(iso)
      return Number.isNaN(d.getTime())
        ? ''
        : d.toLocaleString('en-IE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    }

    function render() {
      $$('.pj-pin').forEach((p) => p.remove())
      const numbers = new Map()
      $$('[data-comment-list]').forEach((list) => {
        const prefix = list.dataset.commentList
        const mine = comments.filter((c) => typeof c.target === 'string' && inList(prefix, c.target))
        list.replaceChildren()
        if (!mine.length) return
        list.append(
          el('h4', { text: `${list.dataset.commentHeading || 'Comments'} (${mine.length})` }),
          el(
            'ol',
            {},
            mine.map((c, i) => {
              numbers.set(c.id, i + 1)
              const status = statusWord[c.status] ? c.status : 'open'
              const where = $(`[data-comment-target="${CSS.escape(c.target)}"]`)
              const label = where?.dataset.commentLabel
              return el(
                'li',
                { class: 'pj-comment', id: `comment-${c.id}`, 'data-status': status },
                el('span', { class: 'pj-comment-no', 'aria-hidden': 'true', text: String(i + 1) }),
                el('p', { class: 'pj-comment-body' }, el('span', { class: 'pj-sr', text: `Comment ${i + 1}: ` }), c.body),
                el(
                  'div',
                  { class: 'pj-comment-meta' },
                  el('span', { class: `pj-chip pj-chip--${status}`, text: statusWord[status] }),
                  label && prefix !== c.target ? el('span', { text: label }) : null,
                  c.x === null || c.x === undefined ? el('span', { text: 'Whole item' }) : null,
                  el('span', { text: dateText(c.created_at) }),
                  status === 'open'
                    ? el('button', {
                        class: 'pj-btn pj-btn--small pj-btn--quiet pj-btn--danger',
                        type: 'button',
                        text: 'Delete',
                        'aria-label': `Delete comment ${i + 1}`,
                        onclick: async () => {
                          if (!window.confirm('Delete this comment?')) return
                          try {
                            await remove(c.id)
                            say('Comment deleted.')
                          } catch (e) {
                            fail(e)
                          }
                        },
                      })
                    : null,
                ),
                c.reply ? el('p', { class: 'pj-comment-reply', text: c.reply }) : null,
              )
            }),
          ),
        )
      })
      comments.forEach((c) => {
        if (c.x === null || c.x === undefined || c.y === null || c.y === undefined) return
        const host = $(`[data-comment-target="${CSS.escape(c.target)}"]`)
        if (!host) return
        const n = numbers.get(c.id) || '•'
        host.append(
          el('button', {
            class: 'pj-pin',
            type: 'button',
            style: `left:${Math.max(0, Math.min(1, c.x)) * 100}%;top:${Math.max(0, Math.min(1, c.y)) * 100}%`,
            'data-status': statusWord[c.status] ? c.status : 'open',
            'aria-label': `Comment ${n}: ${c.body.slice(0, 80)}`,
            text: String(n),
            onclick: (e) => {
              e.stopPropagation()
              const item = document.getElementById(`comment-${c.id}`)
              if (!item) return
              item.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' })
              item.classList.add('pj-flash')
              window.setTimeout(() => item.classList.remove('pj-flash'), 1600)
            },
          }),
        )
      })
      document.body.toggleAttribute('data-comments-loaded', loaded)
    }

    /* The sign-in control in the top bar, and the two dialogs. */
    function paintAuth() {
      const box = $('[data-auth]')
      if (!box) return
      document.body.toggleAttribute('data-signed-in', Boolean(session))
      if (!backend) {
        box.replaceChildren()
        return
      }
      if (session) {
        box.replaceChildren(
          el('span', { class: 'pj-who', text: session.email || 'Signed in' }),
          el('button', {
            class: 'pj-btn pj-btn--small',
            type: 'button',
            text: 'Sign out',
            onclick: () => {
              writeSession(null)
              comments = []
              loaded = false
              paintAuth()
              render()
              say(doc === 'landing' ? 'Signed out.' : 'Signed out. Comments are hidden.')
            },
          }),
        )
      } else {
        box.replaceChildren(
          el('button', {
            class: 'pj-btn pj-btn--small',
            type: 'button',
            text: doc === 'landing' ? 'Sign in' : 'Sign in to comment',
            onclick: openSignIn,
          }),
        )
      }
    }

    function dialog(id, title, fields, submitText, onSubmit) {
      const old = document.getElementById(id)
      if (old) old.remove()
      const error = el('p', { class: 'pj-form-error', role: 'alert' })
      const submit = el('button', { class: 'pj-btn pj-btn--primary', type: 'submit', text: submitText })
      const cancel = el('button', { class: 'pj-btn', type: 'button', text: 'Cancel' })
      const form = el(
        'form',
        { class: 'pj-form', method: 'dialog' },
        el('h2', { class: 'pj-h3', id: `${id}-title`, text: title }),
        fields,
        error,
        el('div', { class: 'pj-form-actions' }, cancel, submit),
      )
      const d = el('dialog', { class: 'pj-dialog', id, 'aria-labelledby': `${id}-title` }, form)
      cancel.addEventListener('click', () => d.close())
      d.addEventListener('close', () => d.remove())
      form.addEventListener('submit', async (e) => {
        e.preventDefault()
        error.textContent = ''
        submit.disabled = true
        const was = submit.textContent
        submit.textContent = 'Working…'
        try {
          await onSubmit()
          d.close()
        } catch (err) {
          error.textContent = err?.message || plain.other
        } finally {
          submit.disabled = false
          submit.textContent = was
        }
      })
      document.body.append(d)
      d.showModal()
      return d
    }

    function openSignIn() {
      const email = el('input', { class: 'pj-input', type: 'email', name: 'email', autocomplete: 'username', required: true })
      const password = el('input', { class: 'pj-input', type: 'password', name: 'password', autocomplete: 'current-password', required: true })
      dialog(
        'pj-signin',
        doc === 'landing' ? 'Sign in' : 'Sign in to comment',
        [
          el('p', { class: 'pj-muted pj-small', style: 'margin:0', text: 'For the project owner only. Everything else on the page works without signing in.' }),
          el('label', {}, 'Email', email),
          el('label', {}, 'Password', password),
        ],
        'Sign in',
        async () => {
          await signIn(email.value.trim(), password.value)
          paintAuth()
          say(doc === 'landing' ? 'Signed in.' : 'Signed in. Use the Comment buttons to leave a note.')
          await load()
        },
      )
      email.focus()
    }

    function openComposer(target, x, y, returnFocus) {
      const host = $(`[data-comment-target="${CSS.escape(target)}"]`)
      const label = host?.dataset.commentLabel || target
      const where =
        x === null ? 'On the whole thing' : `At ${Math.round(x * 100)}% across, ${Math.round(y * 100)}% down`
      const body = el('textarea', { class: 'pj-input', name: 'body', required: true, maxlength: '2000', rows: '5' })
      const d = dialog(
        'pj-compose',
        'Add a comment',
        [
          el('p', { class: 'pj-muted pj-small', style: 'margin:0' }, el('strong', { text: label }), el('br'), where),
          el('label', {}, 'Comment', body),
        ],
        'Save comment',
        async () => {
          const text = body.value.trim()
          if (!text) throw new Error('Write something first.')
          if (text.length > 2000) throw new Error('Keep it to 2,000 characters.')
          await add(target, x, y, text).catch((e) => {
            if (e.kind === 401) {
              writeSession(null)
              paintAuth()
            }
            throw e
          })
          say('Comment saved.')
        },
      )
      d.addEventListener('close', () => returnFocus?.focus())
      body.focus()
    }

    let picking = null
    function stopPicking() {
      if (!picking) return
      picking.layer.remove()
      document.removeEventListener('keydown', picking.onKey, true)
      const back = picking.button
      picking = null
      back?.focus()
    }
    function startPicking(target, button) {
      stopPicking()
      const host = $(`[data-comment-target="${CSS.escape(target)}"]`)
      if (!host) return
      if (!host.hasAttribute('data-comment-xy')) {
        openComposer(target, null, null, button)
        return
      }
      const whole = el('button', { type: 'button', text: 'Whole thing' })
      const cancel = el('button', { type: 'button', text: 'Cancel' })
      const layer = el(
        'div',
        { class: 'pj-pick-layer' },
        el('div', {}, el('span', { text: 'Tap the point to comment on' }), whole, cancel),
      )
      layer.addEventListener('click', (e) => {
        if (e.target === whole) {
          stopPicking()
          openComposer(target, null, null, button)
          return
        }
        if (e.target === cancel) {
          stopPicking()
          return
        }
        if (e.target instanceof Element && e.target.closest('.pj-pick-layer > div')) return
        const r = host.getBoundingClientRect()
        const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 1000
        const y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 1000
        stopPicking()
        openComposer(target, Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y)), button)
      })
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          stopPicking()
        }
      }
      document.addEventListener('keydown', onKey, true)
      host.append(layer)
      picking = { layer, onKey, button }
      whole.focus()
    }

    function init() {
      session = backend ? readSession() : null
      paintAuth()
      document.addEventListener('click', (e) => {
        const b = e.target instanceof Element ? e.target.closest('[data-comment-for]') : null
        if (!b) return
        if (!session) {
          openSignIn()
          return
        }
        startPicking(b.dataset.commentFor, b)
      })
      if (session) load()
    }

    return { init, render, load, api, signedIn: () => !!session, who: () => session?.email || '', signIn: () => openSignIn() }
  })()

  /* Items marked data-commentable (with an id) get a Comment button and their own list, with the
     target "<doc>/<id>", e.g. plan/calc-live, so that markup is not repeated on every item. */
  function initCommentables() {
    const doc = document.body.dataset.doc || 'doc'
    $$('[data-commentable][id]').forEach((item) => {
      const target = `${doc}/${item.id}`
      const title = $('.pj-item-title', item)?.textContent?.trim() || item.id
      item.dataset.commentTarget = target
      item.dataset.commentLabel = title
      item.append(
        el(
          'div',
          {},
          el('button', {
            class: 'pj-btn pj-btn--small pj-btn--quiet pj-comment-btn',
            type: 'button',
            'data-comment-for': target,
            'aria-label': `Comment on: ${title}`,
            text: 'Comment',
          }),
        ),
        el('div', {
          class: 'pj-comments',
          'data-comment-list': target,
          'data-comment-heading': 'Comments',
        }),
      )
    })
  }

  /* A section marked data-comment-section="<target>" (for example component/time-picker) takes
     comments on a point in its [data-comment-surface] child, and gets a button and a list. */
  function initCommentSections() {
    $$('[data-comment-section]').forEach((sec) => {
      const target = sec.dataset.commentSection
      const surface = $('[data-comment-surface]', sec) || sec
      const name = $('h1, h2, h3, h4', sec)?.textContent?.trim() || target
      surface.dataset.commentTarget = target
      surface.dataset.commentLabel = name
      surface.setAttribute('data-comment-xy', '')
      sec.append(
        el(
          'div',
          { class: 'pj-carousel-actions' },
          el('button', {
            class: 'pj-btn pj-btn--small pj-comment-btn',
            type: 'button',
            'data-comment-for': target,
            'aria-label': `Comment on: ${name}`,
            text: 'Comment on this',
          }),
        ),
        el('div', { class: 'pj-comments', 'data-comment-list': target, 'data-comment-heading': 'Comments' }),
      )
    })
  }

  function boot() {
    initCommentSections()
    initCommentables()
    initToc()
    initFilters()
    Comments.init()
    initJourneys()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()

  window.Projects = { say, el, api: Comments.api, signedIn: Comments.signedIn, who: Comments.who, signIn: Comments.signIn }
})()
