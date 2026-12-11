// Interactive parts of the page:
// 1. Mobile menu  2. Program tabs  3. Year-by-year timeline
// 4. Application checklist (saved in localStorage)  5. Highlighting the current section in the page menu

/* ---------- 1. Mobile menu ---------- */

const menuButton = document.querySelector('.menu-toggle')
const deptNav = document.getElementById('dept-nav')

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true'
  menuButton.setAttribute('aria-expanded', String(!open))
  deptNav.classList.toggle('open', !open)
})

/* ---------- shared: keyboard support for tab lists ---------- */

function setupTabs(tabs, onSelect) {
  function select(index, moveFocus) {
    tabs.forEach((tab, i) => {
      const selected = i === index
      tab.setAttribute('aria-selected', String(selected))
      tab.tabIndex = selected ? 0 : -1
    })
    if (moveFocus) tabs[index].focus()
    onSelect(index)
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, false))
    tab.addEventListener('keydown', event => {
      let next = null
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length
      if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = tabs.length - 1
      if (next !== null) {
        event.preventDefault()
        select(next, true)
      }
    })
  })

  return select
}

/* ---------- 2. Program tabs ---------- */

const programTabs = Array.from(document.querySelectorAll('.tabs [role="tab"]'))
const programPanels = programTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))

setupTabs(programTabs, index => {
  programPanels.forEach((panel, i) => {
    panel.hidden = i !== index
  })
})

/* ---------- 3. Timeline ---------- */

// Drawn from the Philosophy PhD requirements in the University Bulletin.
const YEARS = [
  {
    title: 'Coursework',
    points: [
      'Take graduate seminars toward the 15 required courses (45 units), each passed with a B– or better.',
      'Start on the formal methods requirement, usually PHIL 5090, and the four distribution areas: epistemology and metaphysics, mind and language, value theory, and history of philosophy.',
      'Attend the department colloquium each semester.'
    ]
  },
  {
    title: 'Coursework and first teaching',
    points: [
      'Continue your coursework.',
      'Begin your four Mentored Teaching Experiences as an Assistant in Instruction, after the university and department teaching orientations.',
      'Form your Research Advisory Committee by the end of the year.'
    ]
  },
  {
    title: 'Prospectus and candidacy',
    points: [
      'In your fifth semester, take the Prospectus Seminar (PHIL 5030) and defend your dissertation prospectus before at least three faculty.',
      'Passing the distribution, formal methods, and prospectus requirements completes the qualifying exam. You normally reach candidacy by the end of the fifth semester and can receive an MA.',
      'Complete your teaching experiences.'
    ]
  },
  {
    title: 'Dissertation research',
    points: [
      'Join the Dissertation Seminar (PHIL 8000), required from year four on.',
      'File your Title, Scope, and Procedure form at least a year before you expect to finish.'
    ]
  },
  {
    title: 'Defense',
    points: [
      'Defend your dissertation before a committee of at least five, including at least one member from outside the field.',
      'Submit the final dissertation within three months of the defense.'
    ]
  }
]

const yearTabs = Array.from(document.querySelectorAll('.timeline-steps [role="tab"]'))
const yearPanel = document.getElementById('year-panel')

function showYear(index) {
  const year = YEARS[index]
  yearPanel.setAttribute('aria-labelledby', yearTabs[index].id)
  yearPanel.innerHTML = `
    <p class="year-label">Year ${index + 1}</p>
    <h3>${year.title}</h3>
    <ul>${year.points.map(point => `<li>${point}</li>`).join('')}</ul>`
  yearPanel.classList.remove('changed')
  void yearPanel.offsetWidth // restart the fade
  yearPanel.classList.add('changed')
  document.querySelector('.timeline').style.setProperty('--progress', index / (YEARS.length - 1))
}

setupTabs(yearTabs, showYear)
showYear(0)

/* ---------- 4. Application checklist ---------- */

const STORAGE_KEY = 'washu-phil-checklist'
const boxes = Array.from(document.querySelectorAll('.checklist input[type="checkbox"]'))
const countLabel = document.getElementById('check-count')
const progressFill = document.getElementById('progress-fill')

function loadChecklist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch (err) {
    return {}
  }
}

function saveChecklist(saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch (err) {
    // If storage is blocked, the checklist still works for this visit.
  }
}

function updateProgress() {
  const done = boxes.filter(box => box.checked).length
  countLabel.textContent = done === boxes.length
    ? 'Everything is ready'
    : `${done} of ${boxes.length} ready`
  progressFill.style.width = `${(done / boxes.length) * 100}%`
}

const saved = loadChecklist()
boxes.forEach(box => {
  box.checked = Boolean(saved[box.dataset.item])
  box.addEventListener('change', () => {
    saved[box.dataset.item] = box.checked
    saveChecklist(saved)
    updateProgress()
  })
})
updateProgress()

/* ---------- 5. Highlight the current section in the page menu ---------- */

const sectionLinks = Array.from(document.querySelectorAll('.section-nav a'))
const sections = sectionLinks.map(link => document.querySelector(link.getAttribute('href')))

function markCurrent(id) {
  sectionLinks.forEach(link => {
    const current = link.getAttribute('href') === '#' + id
    link.classList.toggle('active', current)
    if (current) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
    // Keep the active link visible in the scrolling menu on phones
    if (current && link.scrollIntoView && window.innerWidth < 900) {
      link.parentElement.scrollTo({ left: link.offsetLeft - 16, behavior: 'smooth' })
    }
  })
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) markCurrent(entry.target.id)
    })
  }, { rootMargin: '-45% 0px -50% 0px' })
  sections.forEach(section => observer.observe(section))
}
