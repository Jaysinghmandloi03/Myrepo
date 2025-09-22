const socket = io()

const clientsTotal = document.getElementById('clients-total')
const messageContainer = document.getElementById('message-container')
const nameInput = document.getElementById('name-input')
const messageForm = document.getElementById('message-form')
const messageInput = document.getElementById('message-input')

const messageTone = new Audio('message-tone.mp3')

// Update client count
socket.on('clients-total', (data) => {
  clientsTotal.innerText = `Total Clients: ${data}`
})

// Send message
messageForm.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!messageInput.value) return

  const data = {
    name: nameInput.value || 'anonymous',
    message: messageInput.value,
    dateTime: new Date()
  }

  socket.emit('message', data)
  addMessageToUI(true, data)
  messageInput.value = ''
})

// Receive message
socket.on('chat-message', (data) => {
  messageTone.play()
  addMessageToUI(false, data)
})

// Typing feedback
messageInput.addEventListener('focus', sendTypingFeedback)
messageInput.addEventListener('keypress', sendTypingFeedback)
messageInput.addEventListener('blur', () => socket.emit('feedback', { feedback: '' }))

socket.on('feedback', (data) => {
  clearFeedback()
  if (data.feedback) {
    const element = document.createElement('li')
    element.classList.add('message-feedback')
    element.innerHTML = `<p class="feedback">${data.feedback}</p>`
    messageContainer.appendChild(element)
    scrollToBottom()
  }
})

// Functions
function sendTypingFeedback() {
  socket.emit('feedback', { feedback: `✍️ ${nameInput.value || 'anonymous'} is typing a message` })
}

function addMessageToUI(isOwnMessage, data) {
  clearFeedback()
  const element = document.createElement('li')
  element.classList.add(isOwnMessage ? 'message-right' : 'message-left')
  element.innerHTML = `
    <p class="message">
      ${data.message}
      <span>${data.name} ● ${moment(data.dateTime).fromNow()}</span>
    </p>
  `
  messageContainer.appendChild(element)
  scrollToBottom()
}

function clearFeedback() {
  document.querySelectorAll('.message-feedback').forEach(el => el.remove())
}

function scrollToBottom() {
  messageContainer.scrollTo(0, messageContainer.scrollHeight)
}
