/*
 * 62 Lower hub: the behaviour of /projects/62lower/ (index.html). No framework, no build step.
 *
 *   - The path:   the gate buttons are tabs; the panel under them shows the chosen gate.
 *   - Decisions:  after sign-in, the `decisions` table, read-only: what was asked, the options,
 *                 what Chris chose. Questions are asked and answered in conversation, not here.
 *   - Recently:   after sign-in, the newest rows of the `activity` table.
 *
 * Signed-in calls go through window.Projects.api (projects.js), which holds the session and
 * refreshes it. Nothing private is in this file or the HTML: it all comes from the rows.
 * Contract: chris-quinn docs/projects.md, "A hub page".
 */
;(() => {
  'use strict'
  const P = window.Projects
  if (!P) return
  const { el, say } = P
  const $ = (sel, root = document) => root.querySelector(sel)
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))

  /* The path ------------------------------------------------------------------------------- */
  function initPath() {
    const tabs = $$('.hub-step')
    if (!tabs.length) return
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        const panel = document.getElementById(t.getAttribute('aria-controls'))
        if (panel) panel.hidden = !on
      })
      if (focus) tab.focus()
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false))
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
        if (step) {
          e.preventDefault()
          select(tabs[(i + step + tabs.length) % tabs.length], true)
        } else if (e.key === 'Home') {
          e.preventDefault()
          select(tabs[0], true)
        } else if (e.key === 'End') {
          e.preventDefault()
          select(tabs[tabs.length - 1], true)
        }
      })
    })
    select(tabs.find((t) => t.dataset.state === 'now') || tabs[0], false)
  }

  /* Dates ---------------------------------------------------------------------------------- */
  const day = new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'short', timeZone: 'Europe/Dublin' })
  const clock = new Intl.DateTimeFormat('en-IE', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Dublin' })

  /* Decisions ------------------------------------------------------------------------------ */
  const chevron = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 16 16')
    svg.setAttribute('class', 'hub-chevron')
    svg.setAttribute('aria-hidden', 'true')
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M3.5 6l4.5 4.5L12.5 6')
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', 'currentColor')
    path.setAttribute('stroke-width', '1.6')
    svg.append(path)
    return svg
  }

  const optionLabel = (d, key) => {
    if (key === 'other') return 'Something else'
    return (d.options || []).find((o) => o.key === key)?.label || key
  }

  /* Read-only: questions are asked and answered in conversation; this is the record to read. */
  function decisionCard(d, openIt) {
    const answered = d.status === 'answered'
    const name = `decision-${d.id}`
    const options = (d.options || []).map((o) =>
      el(
        'div',
        { class: 'hub-option', 'data-chosen': String(d.answer === o.key) },
        el(
          'span',
          { class: 'hub-option-label' },
          el('span', { text: o.label }),
          d.answer === o.key ? el('span', { class: 'pj-chip pj-chip--live', text: 'Chosen' }) : null,
          d.recommended === o.key ? el('span', { class: 'pj-chip pj-chip--doing', text: 'Recommended' }) : null,
        ),
        o.detail ? el('span', { class: 'hub-option-detail', text: o.detail }) : null,
      ),
    )
    const body = el(
      'div',
      { class: 'hub-decision-body' },
      el(
        'div',
        { class: 'hub-context' },
        String(d.context || '')
          .split(/\n\s*\n/)
          .filter(Boolean)
          .map((p) => el('p', { text: p.trim() })),
      ),
      el('div', { class: 'hub-options' }, options),
      d.why ? el('p', { class: 'hub-why' }, el('b', { text: 'Why it was recommended' }), d.why) : null,
      d.note ? el('p', { class: 'hub-why' }, el('b', { text: 'Note' }), d.note) : null,
    )
    const meta = answered
      ? el('p', { class: 'hub-decision-meta' }, 'Decided: ', el('strong', { text: optionLabel(d, d.answer) }), ` on ${day.format(new Date(d.answered_at || d.asked_at))}`)
      : el('p', { class: 'hub-decision-meta', text: `Open since ${day.format(new Date(d.asked_at))}, to be answered in conversation` })
    const card = el(
      'details',
      { class: 'hub-decision', id: name, 'data-status': d.status },
      el('summary', {}, el('h3', { class: 'hub-decision-title', text: d.title }), chevron(), meta),
      body,
    )
    if (openIt) card.open = true
    return el('li', {}, card)
  }

  function paintDecisions(rows) {
    const open = rows.filter((d) => d.status === 'open')
    const answered = rows.filter((d) => d.status === 'answered')
    const list = $('[data-decisions]')
    const count = $('[data-decisions-count]')
    if (count) count.textContent = `${answered.length} decided${open.length ? `, ${open.length} open` : ''}`
    $$('[data-open-count]').forEach((n) => (n.textContent = `${answered.length} decided${open.length ? `, ${open.length} open` : ''}`))
    if (!list) return
    if (!rows.length) {
      list.replaceChildren(el('li', {}, el('p', { class: 'hub-empty', text: 'No decisions recorded yet.' })))
      return
    }
    const keepOpen = new Set($$('details[open]', list).map((n) => n.id))
    list.replaceChildren(
      ...open.map((d) => decisionCard(d, keepOpen.has(`decision-${d.id}`))),
      ...answered.map((d) => decisionCard(d, keepOpen.has(`decision-${d.id}`))),
    )
  }

  /* Activity ------------------------------------------------------------------------------- */
  const kinds = {
    done: ['Done', 'pj-chip--live'],
    found: ['Found', 'pj-chip--doing'],
    decided: ['Decided', 'pj-chip--doing'],
    waiting: ['Waiting', 'pj-chip--waiting'],
    note: ['Note', 'pj-chip--parked'],
  }
  function paintActivity(rows) {
    const list = $('[data-activity]')
    if (!list) return
    if (!rows.length) {
      list.replaceChildren(el('li', {}, el('span', {}), el('p', { class: 'hub-feed-detail', text: 'Nothing recorded yet.' })))
      return
    }
    list.replaceChildren(
      ...rows.map((a) => {
        const at = new Date(a.at)
        const [label, cls] = kinds[a.kind] || kinds.note
        return el(
          'li',
          {},
          el('time', { datetime: a.at, text: `${day.format(at)} ${clock.format(at)}` }),
          el('div', { class: 'hub-feed-title' }, el('span', { text: a.title }), el('span', { class: `pj-chip ${cls}`, text: label })),
          a.detail ? el('p', { class: 'hub-feed-detail', text: a.detail }) : null,
        )
      }),
    )
  }

  /* Load ----------------------------------------------------------------------------------- */
  let loading = false
  async function load() {
    if (!P.signedIn() || loading) return
    loading = true
    try {
      const [decisions, activity] = await Promise.all([
        P.api('/rest/v1/decisions?select=*&status=in.(open,answered)&order=sort.asc'),
        P.api('/rest/v1/activity?select=*&order=at.desc&limit=12'),
      ])
      paintDecisions(decisions || [])
      paintActivity(activity || [])
    } catch (err) {
      if (P.signedIn()) say(err?.message || 'Could not load the workspace.', 'error')
    } finally {
      loading = false
    }
  }

  function init() {
    initPath()
    $$('[data-sign-in]').forEach((b) => b.addEventListener('click', () => P.signIn()))
    document.addEventListener('pj:auth', () => window.setTimeout(load, 0))
    load()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
