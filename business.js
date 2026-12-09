(() => {
  const explorer = document.getElementById('tool-explorer');
  const iconMarkup = (name) => `<svg class="business-icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const numberLabel = (number) => String(number).padStart(2, '0');

  function renderBoard() {
    const lanes = [
      ['New lead', [['Oak &amp; Field', '$2,400'], ['Lumen Co.', '$1,200']]],
      ['In conversation', [['Maple Studio', '$3,100'], ['Atlas Works', '$860']]],
      ['Proposal sent', [['Cedar House', '$5,200'], ['Morrow Design', '$1,900']]],
    ];
    return `<div class="preview-board">${lanes.map(([title, cards]) => `
      <div class="preview-lane"><h6>${title}</h6><ul role="list">
        ${cards.map(([name, value]) => `<li><strong>${name}</strong><small>${value}</small></li>`).join('')}
      </ul></div>`).join('')}</div>`;
  }

  function renderRows(rows) {
    return `<ul class="preview-rows" role="list">${rows.map(([name, detail, status]) => `
      <li><span><strong>${name}</strong><small>${detail}</small></span><span class="preview-tag">${status}</span></li>`).join('')}
    </ul>`;
  }

  function renderCalendar() {
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const events = new Set([10, 12, 19]);
    const weeks = Array.from({ length: 4 }, (_, week) => {
      return `<tr>${weekdays.map((_, day) => {
        const date = week * 7 + day + 2;
        return events.has(date) ? `<td class="has-event" aria-label="${date}, event scheduled">${date}</td>` : `<td>${date}</td>`;
      }).join('')}</tr>`;
    });
    return `<table class="preview-calendar" aria-label="Example calendar for November 2026">
      <thead><tr>${weekdays.map((day) => `<th scope="col" aria-label="${day}">${day[0]}</th>`).join('')}</tr></thead>
      <tbody>${weeks.join('')}</tbody></table>`;
  }

  function renderMessages() {
    const channels = [
      ['whatsapp', 'WhatsApp', 'Thursday works for me!'],
      ['instagram', 'Instagram', 'Could you share your pricing?'],
      ['messenger', 'Messenger', 'Do you have any openings next week?'],
      ['telegram', 'Telegram', 'I’d like to book a consultation.'],
    ];
    const channelLabel = (id, name) => `<img src="assets/social-${id}.webp" width="24" height="24" alt=""><strong>${name}</strong>`;

    return `<div class="preview-inbox">
      <div class="preview-messages">
        <div class="preview-message-channel">${channelLabel('sms', 'SMS')}<small>Maya Chen</small></div>
        <p class="preview-message-bubble">Hi! Is Thursday still available?</p>
        <p class="preview-message-bubble preview-message-reply">Yes — I can hold 10:00 for you.</p>
        <p class="preview-message-compose" aria-hidden="true">Write a reply… <span>↗</span></p>
      </div>
      <ul class="preview-channel-list" role="list" aria-label="Sample social messages">
        ${channels.map(([id, name, message]) => `<li><div class="preview-message-channel">${channelLabel(id, name)}</div><p>${message}</p></li>`).join('')}
      </ul>
    </div>`;
  }

  function renderForm() {
    const fields = ['Full name', 'Work email', 'How can we help?'];
    return `<dl class="preview-fields">${fields.map((field) => `<div><dt>${field}</dt><dd aria-label="Sample field"></dd></div>`).join('')}</dl>
      <span class="preview-form-action" aria-hidden="true">Submit inquiry ↗</span>`;
  }

  function renderWorkflow() {
    const steps = ['New lead captured', 'Assign account owner', 'Create follow-up task'];
    return `<ol class="preview-flow" role="list">${steps.map((step, index) => `
      <li><span aria-hidden="true">${numberLabel(index + 1)}</span>${step}<span class="preview-tag">${index === 0 ? 'Trigger' : 'Action'}</span></li>`).join('')}
    </ol>`;
  }

  const groups = [
    {
      id: 'customers', label: 'Customers & relationships', tools: [
        {
          id: 'contact', icon: 'contact', name: 'Contact', title: 'Customer directory',
          description: 'Keep customer and business contact information organized and accessible.',
          rows: [
            ['Maya Chen', 'Oak &amp; Field · maya@oakfield.example', 'Client'],
            ['Leo Ellis', 'Lumen Co. · leo@lumen.example', 'Lead'],
            ['Nina Park', 'Maple Studio · nina@maple.example', 'Client'],
          ],
        },
        {
          id: 'appointments', icon: 'appointments', name: 'Appointment', title: 'Upcoming bookings',
          description: 'Schedule, organize, and manage client appointments without the back-and-forth.',
          rows: [
            ['Discovery call', 'Today, 10:00–10:30 · Maya Chen', 'Confirmed'],
            ['Project kickoff', 'Today, 14:00–14:45 · Leo Ellis', 'Confirmed'],
            ['Client check-in', 'Tomorrow, 09:30–10:00', 'Pending'],
          ],
        },
        {
          id: 'calendar', icon: 'calendar', name: 'Calendar', title: 'November 2026',
          description: 'See your schedule at a glance and coordinate upcoming business activities.',
          render: renderCalendar,
        },
        {
          id: 'lead-pipeline', icon: 'pipeline', name: 'Lead Pipeline', title: 'Sales board',
          description: 'Keep every opportunity organized, track customer progress, and manage your sales journey from first contact to conversion.',
          render: renderBoard,
        },
      ],
    },
    {
      id: 'communication', label: 'Communication & productivity', tools: [
        {
          id: 'email', icon: 'email', name: 'Email', title: 'Inbox',
          description: 'Manage business correspondence and keep important customer conversations organized.',
          rows: [
            ['Maya Chen', 'Re: Scope and next steps', 'Unread'],
            ['Leo Ellis', 'Kickoff agenda and files', 'Replied'],
            ['Nina Park', 'Thanks for signing!', 'Archived'],
          ],
        },
        {
          id: 'messages', icon: 'messages', name: 'Messages', title: 'Unified inbox',
          description: 'Keep SMS and social conversations together in one inbox.',
          render: renderMessages,
        },
        {
          id: 'phone-calls', icon: 'phone', name: 'Phone Calls', title: 'Recent calls',
          description: 'Stay connected with customers and manage business calls from one convenient workspace.',
          rows: [
            ['↗ Maya Chen', 'Outgoing · Today, 09:42', '04:26'],
            ['↙ Leo Ellis', 'Incoming · Today, 08:18', '02:11'],
            ['↙ Nina Park', 'Missed · Yesterday, 16:20', 'Call back'],
          ],
        },
        {
          id: 'task-manager', icon: 'tasks', name: 'Task Manager', title: 'My team’s tasks',
          description: 'Organize daily responsibilities, track progress, and keep important work moving.',
          rows: [
            ['□ Send welcome packet', 'Maya Chen · Due today', 'To do'],
            ['□ Draft proposal', 'Leo Ellis · Due Thursday', 'In progress'],
            ['✓ Review inquiry', 'Nina Park · Completed', 'Done'],
          ],
        },
      ],
    },
    {
      id: 'operations', label: 'Operations & collaboration', tools: [
        {
          id: 'form-builder', icon: 'form', name: 'Form Builder', title: 'New project inquiry',
          description: 'Create and customize forms to collect information, capture leads, and simplify data collection.',
          render: renderForm,
        },
        {
          id: 'automation', icon: 'automation', name: 'Automation', title: 'New lead follow-up',
          description: 'Connect repetitive tasks and build automated workflows that save time and reduce manual work.',
          render: renderWorkflow,
        },
        {
          id: 'team', icon: 'team', name: 'Team', title: 'Workspace members',
          description: 'Bring your people together, organize responsibilities, and collaborate more efficiently.',
          rows: [
            ['Maya Chen', 'Client success · 3 assigned tasks', 'Admin'],
            ['Leo Ellis', 'Operations · 5 assigned tasks', 'Member'],
            ['Nina Park', 'Sales · 2 assigned tasks', 'Member'],
          ],
        },
        {
          id: 'integrations', icon: 'integrations', name: 'Integrations', title: 'Connected apps',
          description: 'Connect ExpertHub with the services and applications your business already uses.',
          rows: [
            ['Google Calendar', 'Sync business events', 'Connected'],
            ['Slack', 'Send workspace updates', 'Connected'],
            ['Zapier', 'Connect your workflows', 'Available'],
          ],
        },
      ],
    },
  ];

  const toolCount = groups.reduce((total, group) => total + group.tools.length, 0);
  let toolNumber = 0;
  explorer.innerHTML = `
    ${groups.map((group) => `
      <section class="tool-category" id="group-${group.id}" aria-labelledby="group-${group.id}-title">
        <div class="tool-category-header">
          <h3 class="tool-category-title" id="group-${group.id}-title">${group.label}</h3>
          <button class="tool-autoplay" type="button" aria-describedby="group-${group.id}-title" hidden>Pause previews</button>
        </div>
        <div class="tool-group">
          <div class="tool-picker">
            <p class="business-kicker">Select a tool</p>
            <div class="tool-list" role="tablist" aria-labelledby="group-${group.id}-title" aria-orientation="vertical">
              ${group.tools.map((tool, position) => renderTab(tool.id, `${iconMarkup(tool.icon)}<span>${tool.name}</span>`, position === 0)).join('')}
            </div>
          </div>
          <div class="tool-previews">
            ${group.tools.map((tool, position) => renderPreview(group, tool, ++toolNumber, position === 0)).join('')}
          </div>
        </div>
      </section>`).join('')}`;

  function renderTab(panel, content, selected) {
    return `<button type="button" id="${panel}-tab" role="tab" aria-controls="${panel}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">${content}</button>`;
  }

  function renderPreview(group, tool, number, selected) {
    return `<div class="tool-preview" id="${tool.id}" role="tabpanel" aria-labelledby="${tool.id}-tab" tabindex="0"${selected ? '' : ' hidden'}>
      <p class="business-kicker">${numberLabel(number)} / ${toolCount} <span aria-hidden="true">·</span> ${group.id}</p>
      <h4>${tool.name}</h4>
      <p class="tool-description">${tool.description}</p>
      <div class="preview-window">
        <div class="preview-bar"><strong>${iconMarkup(tool.icon)} Studio North / ${tool.name}</strong><span>Illustrative preview</span></div>
        <div class="preview-content"><h5>${tool.title}</h5>${tool.render ? tool.render() : renderRows(tool.rows)}</div>
      </div>
    </div>`;
  }

  const compactPicker = window.matchMedia('(max-width: 640px)');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toolLists = Array.from(explorer.querySelectorAll('.tool-list'));
  const previewInterval = 4000;
  const previewVisibilityThreshold = .25;

  function syncOrientation() {
    toolLists.forEach((list) => list.setAttribute('aria-orientation', compactPicker.matches ? 'horizontal' : 'vertical'));
  }

  function connectToolTabs(list) {
    const category = list.closest('.tool-category');
    const playback = category.querySelector('.tool-autoplay');
    const tabs = Array.from(list.children);
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    let selected = 0;
    let inView = false;
    let paused = false;
    let previewTimer;

    function select(index) {
      if (index === selected) return;
      tabs[selected].setAttribute('aria-selected', 'false');
      tabs[selected].tabIndex = -1;
      panels[selected].hidden = true;
      tabs[index].setAttribute('aria-selected', 'true');
      tabs[index].tabIndex = 0;
      panels[index].hidden = false;
      selected = index;
    }

    function syncAutoplay() {
      window.clearTimeout(previewTimer);
      if (!inView || paused || document.hidden || motionPreference.matches) return;
      previewTimer = window.setTimeout(() => {
        select((selected + 1) % tabs.length);
        syncAutoplay();
      }, previewInterval);
    }

    function setPaused(value) {
      if (paused === value) return;
      paused = value;
      playback.textContent = paused ? 'Play previews' : 'Pause previews';
      syncAutoplay();
    }

    function selectManually(index) {
      setPaused(true);
      select(index);
    }

    list.addEventListener('click', (event) => {
      const index = tabs.indexOf(event.target.closest('button'));
      if (index !== -1) selectManually(index);
    });

    list.addEventListener('keydown', (event) => {
      const index = tabs.indexOf(event.target);
      if (index === -1 || event.altKey || event.ctrlKey || event.metaKey) return;
      const isCompact = compactPicker.matches;
      const rowStep = isCompact ? 2 : 1;
      let next;

      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (isCompact && event.key === 'ArrowLeft') next = index - 1;
      if (isCompact && event.key === 'ArrowRight') next = index + 1;
      if (event.key === 'ArrowUp') next = index - rowStep;
      if (event.key === 'ArrowDown') next = index + rowStep;
      if (next === undefined) return;

      event.preventDefault();
      next = (next + tabs.length) % tabs.length;
      selectManually(next);
      tabs[next].focus();
    });

    if ('IntersectionObserver' in window) {
      function syncMotion() {
        playback.hidden = motionPreference.matches;
        syncAutoplay();
      }

      const observer = new IntersectionObserver(([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= previewVisibilityThreshold;
        if (inView === visible) return;
        inView = visible;
        syncAutoplay();
      }, { threshold: previewVisibilityThreshold });

      observer.observe(category.querySelector('.tool-previews'));
      category.querySelector('.tool-group').addEventListener('focusin', () => setPaused(true));
      playback.addEventListener('click', () => setPaused(!paused));
      document.addEventListener('visibilitychange', syncAutoplay);
      motionPreference.addEventListener('change', syncMotion);
      syncMotion();
    }

    return selectManually;
  }

  const selectTool = toolLists.map(connectToolTabs);
  syncOrientation();
  compactPicker.addEventListener('change', syncOrientation);

  function openLinkedTool() {
    const id = window.location.hash.slice(1);
    const groupIndex = groups.findIndex((group) => group.tools.some((tool) => tool.id === id));
    if (groupIndex === -1) return;
    selectTool[groupIndex](groups[groupIndex].tools.findIndex((tool) => tool.id === id));
    document.getElementById(id).scrollIntoView();
  }

  window.addEventListener('hashchange', openLinkedTool);
  openLinkedTool();

  const chat = document.querySelector('.assistant-chat');
  const chatLines = Array.from(chat.querySelectorAll('[data-chat-text]'), (line) => {
    const transcript = document.createElement('span');
    transcript.textContent = line.textContent;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    const output = document.createTextNode('');
    visual.append(output);
    line.replaceChildren(transcript, visual);
    return { letters: Array.from(transcript.textContent), output };
  });
  const chatSteps = [
    { stage: 'question', line: chatLines[0], interval: 36 },
    { stage: 'thinking', delay: 680 },
    { stage: 'answer', line: chatLines[1], interval: 31 },
    { stage: 'answer', line: chatLines[2], interval: 25 },
    { stage: 'complete', delay: 4500 }
  ];
  let chatInView = false;
  let chatTimer;

  function playChat() {
    chatLines.forEach(({ output }) => { output.data = ''; });
    playStep(0);
  }

  function playStep(index) {
    const step = chatSteps[index];
    chat.dataset.stage = step.stage;
    const next = () => {
      if (index + 1 < chatSteps.length) playStep(index + 1);
      else playChat();
    };

    if (!step.line) {
      chatTimer = window.setTimeout(next, step.delay);
      return;
    }

    const { letters, output } = step.line;
    let position = 0;

    function type() {
      output.appendData(letters[position++]);
      chatTimer = window.setTimeout(position < letters.length ? type : next, step.interval);
    }

    type();
  }

  function syncChat() {
    if (!chatInView || document.hidden || motionPreference.matches) {
      window.clearTimeout(chatTimer);
      delete chat.dataset.stage;
    } else if (!chat.hasAttribute('data-stage')) {
      playChat();
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      chatInView = entry.isIntersecting && (chatInView || entry.intersectionRatio >= .25);
      syncChat();
    }, { threshold: .25 });
    observer.observe(chat);
  }

  document.addEventListener('visibilitychange', syncChat);
  motionPreference.addEventListener('change', syncChat);
  syncChat();
})();
