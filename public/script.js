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
const paymentModal   = document.getElementById('paymentModal');

let conversationHistory = [];
let usageCount = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);

// 초기 UI 반영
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

// 엔터키 전송 (Shift+Enter = 줄바꿈)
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

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || sendBtn.disabled) return;

  if (usageCount >= DEMO_LIMIT) {
    openPaymentModal();
    return;
  }

  // 웰컴 카드 제거
  const welcomeCard = document.querySelector('.welcome-card');
  if (welcomeCard) welcomeCard.remove();

  appendMessage('user', text);
  conversationHistory.push({ role: 'user', content: text });

  userInput.value = '';
  userInput.style.height = 'auto';
  sendBtn.disabled = true;

  // 사용량 증가
  usageCount++;
  localStorage.setItem(STORAGE_KEY, String(usageCount));
  updateUsageUI();

  const loadingEl = appendLoading();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversationHistory })
    });

    const data = await res.json();
    loadingEl.remove();

    if (!res.ok || data.error) {
      appendMessage('bot', '⚠️ 오류가 발생했습니다: ' + (data.error || '서버 오류'));
    } else {
      appendMessage('bot', data.content);
      conversationHistory.push({ role: 'assistant', content: data.content });
    }

  } catch (err) {
    loadingEl.remove();
    appendMessage('bot', '⚠️ 서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.');
    console.error(err);
  } finally {
    sendBtn.disabled = false;
    if (usageCount >= DEMO_LIMIT) {
      lockInput();
      showLockMessage();
      openPaymentModal();
    } else {
      userInput.focus();
    }
  }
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
    warningText.textContent = `⚠️ 무료 문의가 ${remaining}회 남았습니다. 이후 서비스 이용을 위해 업그레이드하세요.`;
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
  paymentModal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closePaymentModal() {
  paymentModal.classList.remove('show');
  document.body.style.overflow = '';
}

// 모달 바깥 클릭 시 닫기
paymentModal.addEventListener('click', e => {
  if (e.target === paymentModal) closePaymentModal();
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
