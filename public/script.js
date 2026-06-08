const DEMO_LIMIT = 100;
const WARN_AT    = 90;
const STORAGE_KEY = 'icb_usage_count';

const chatContainer  = document.getElementById('chatContainer');
const userInput      = document.getElementById('userInput');
const sendBtn        = document.getElementById('sendBtn');
const usageCountEl   = document.getElementById('usageCount');
const usageFillEl    = document.getElementById('usageFill');
const usageHintEl    = document.getElementById('usageHint');
const warningBanner  = document.getElementById('warningBanner');
const warningText    = document.getElementById('warningText');

let usageCount = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);

updateUsageUI();
if (usageCount >= DEMO_LIMIT) lockInput();

// 빠른 질문 버튼
document.querySelectorAll('.quick-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (usageCount >= DEMO_LIMIT) { openPaymentModal(); return; }
    userInput.value = btn.dataset.query;
    sendMessage();
  });
});

// 엔터키 전송
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// 자동 높이 조절
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
});

function sendMessage() {
  const text = userInput.value.trim();
  if (!text || sendBtn.disabled) return;

  if (usageCount >= DEMO_LIMIT) { openPaymentModal(); return; }

  const welcomeCard = document.querySelector('.welcome-card');
  if (welcomeCard) welcomeCard.remove();

  appendMessage('user', text);

  userInput.value = '';
  userInput.style.height = 'auto';
  sendBtn.disabled = true;

  usageCount++;
  localStorage.setItem(STORAGE_KEY, String(usageCount));
  updateUsageUI();

  // FAQ 매칭 (약간의 지연으로 자연스러운 UX)
  const loadingEl = appendLoading();
  setTimeout(() => {
    loadingEl.remove();
    const result = findAnswer(text);

    if (result) {
      appendMessage('bot', `📂 [${result.category}]\n\n${result.answer}`);
    } else {
      appendMessage('bot', `죄송합니다. "${text}"에 대한 정보를 찾지 못했습니다.\n\n아래 키워드로 다시 질문해보세요:\n• 1급/2급/3급/4급 감염병\n• MERS, 결핵, MRSA, VRE, CRE, 노로바이러스\n• 공기주의, 비말주의, 접촉주의\n• PPE 착용 순서, 격리 해제\n• 손위생, 신고방법`);
    }

    sendBtn.disabled = false;

    if (usageCount >= DEMO_LIMIT) {
      lockInput();
      showLockMessage();
      openPaymentModal();
    } else {
      userInput.focus();
    }
  }, 600);
}

function updateUsageUI() {
  const remaining = DEMO_LIMIT - usageCount;
  const pct = (usageCount / DEMO_LIMIT) * 100;

  usageCountEl.textContent = `${usageCount} / ${DEMO_LIMIT}`;
  usageFillEl.style.width  = pct + '%';

  if (usageCount >= DEMO_LIMIT) {
    usageFillEl.className = 'usage-fill danger';
    usageHintEl.textContent = '무료 문의 소진';
    usageHintEl.className   = 'usage-hint urgent';
    warningBanner.classList.add('show');
    warningText.textContent = '🔒 무료 문의 100회를 모두 사용하셨습니다. 계속 이용하려면 업그레이드하세요.';
  } else if (usageCount >= WARN_AT) {
    usageFillEl.className = 'usage-fill warning';
    usageHintEl.textContent = `잔여 ${remaining}회`;
    usageHintEl.className   = 'usage-hint urgent';
    warningBanner.classList.add('show');
    warningText.textContent = `⚠️ 무료 문의가 ${remaining}회 남았습니다. 이후 이용을 위해 업그레이드하세요.`;
  } else {
    usageFillEl.className = 'usage-fill';
    usageHintEl.textContent = `잔여 ${remaining}회`;
    usageHintEl.className   = 'usage-hint';
    warningBanner.classList.remove('show');
  }
}

function lockInput() {
  userInput.disabled = true;
  userInput.placeholder = '🔒 무료 체험이 종료되었습니다. 업그레이드 후 이용해주세요.';
  sendBtn.disabled = true;
  document.querySelector('.input-wrapper').classList.add('locked');
  document.querySelectorAll('.quick-btn').forEach(b => b.disabled = true);
}

function showLockMessage() {
  const div = document.createElement('div');
  div.className = 'lock-message';
  div.innerHTML = `
    <strong>🔒 무료 체험 100회 종료</strong>
    <p>더 많은 감염관리 정보가 필요하시면 프리미엄 플랜으로 업그레이드하세요.</p>
    <button onclick="openPaymentModal()">지금 업그레이드하기 →</button>
  `;
  chatContainer.appendChild(div);
  scrollToBottom();
}

function openPaymentModal() {
  document.getElementById('paymentModal').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closePaymentModal() {
  document.getElementById('paymentModal').classList.remove('show');
  document.body.style.overflow = '';
}

document.getElementById('paymentModal').addEventListener('click', e => {
  if (e.target === document.getElementById('paymentModal')) closePaymentModal();
});

function handlePayment(plan) {
  alert(`결제 페이지로 이동합니다.\n선택 플랜: ${plan === 'monthly' ? '기관 월정액 (₩49,000/월)' : '연간 구독 (₩39,000/월)'}\n\n실제 결제 시스템 연동 후 활성화됩니다.`);
}

function appendMessage(role, text) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'bot' ? '🏥' : '👤';

  const content = document.createElement('div');
  content.className = 'message-content';

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;

  const time = document.createElement('div');
  time.className = 'message-time';
  time.textContent = getTime();

  content.appendChild(bubble);
  content.appendChild(time);
  wrapper.appendChild(avatar);
  wrapper.appendChild(content);
  chatContainer.appendChild(wrapper);
  scrollToBottom();
  return wrapper;
}

function appendLoading() {
  const wrapper = document.createElement('div');
  wrapper.className = 'message bot';

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = '🏥';

  const content = document.createElement('div');
  content.className = 'message-content';

  const indicator = document.createElement('div');
  indicator.className = 'typing-indicator';
  indicator.innerHTML = '<span></span><span></span><span></span>';

  content.appendChild(indicator);
  wrapper.appendChild(avatar);
  wrapper.appendChild(content);
  chatContainer.appendChild(wrapper);
  scrollToBottom();
  return wrapper;
}

function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function getTime() {
  return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}
