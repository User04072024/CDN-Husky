// `url` and `contentType` are defined in data.ejs before this file is loaded.
const messages = window.dataMessages;

function formatMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

function copyLink(link) {
  const tempInput = document.createElement('textarea');
  tempInput.value = link;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand('copy');
  document.body.removeChild(tempInput);

  if (document.queryCommandSupported('copy')) {
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.textContent = messages.copied;
    document.body.appendChild(notif);
    setTimeout(() => {
      notif.style.display = 'none';
    }, 2000);
  } else {
    alert(formatMessage(messages.copyManually, { link }));
  }
}

const filePreview = document.getElementById('filePreview');
const extension = new URL(url).pathname.split('/').pop().split('.').pop().toLowerCase();
const mimeType = contentType.split(';')[0].toLowerCase();
const PREVIEW_WIDTH = 180;
const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'avif', 'svg'];
const videoExtensions = ['mp4', 'webm', 'mov', 'm4v', 'ogv'];
const audioExtensions = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'];

function showTypeCard(icon, label) {
  const card = document.createElement('div');
  card.className = 'file-type-card';
  card.setAttribute('role', 'img');
  card.setAttribute('aria-label', `${label} ${messages.file}`);

  const symbol = document.createElement('span');
  symbol.className = 'file-type-icon';
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = icon;

  const description = document.createElement('span');
  description.className = 'file-type-label';
  description.textContent = label;
  card.append(symbol, description);
  filePreview.appendChild(card);
}

if (mimeType.startsWith('image/') || imageExtensions.includes(extension)) {
  const image = document.createElement('img');
  image.src = url;
  image.alt = messages.uploadedImage;
  image.width = PREVIEW_WIDTH;
  image.addEventListener('error', () => {
    image.remove();
    showTypeCard('🖼️', messages.image);
  }, { once: true });
  filePreview.appendChild(image);
} else if (mimeType.startsWith('video/') || videoExtensions.includes(extension)) {
  showTypeCard('▶', messages.video);
  const video = document.createElement('video');
  video.src = url;
  video.width = PREVIEW_WIDTH;
  video.controls = true;
  video.preload = 'metadata';
  filePreview.appendChild(video);
} else if (mimeType.startsWith('audio/') || audioExtensions.includes(extension)) {
  showTypeCard('♫', messages.audio);
  const audio = document.createElement('audio');
  audio.src = url;
  audio.controls = true;
  filePreview.appendChild(audio);
} else {
  const types = {
    pdf: ['📕', messages.pdf],
    zip: ['🗜', messages.archive],
    rar: ['🗜', messages.archive],
    '7z': ['🗜', messages.archive],
    gz: ['🗜', messages.archive],
    doc: ['📄', messages.document],
    docx: ['📄', messages.document],
    txt: ['📝', messages.text],
    csv: ['📊', messages.spreadsheet],
    xls: ['📊', messages.spreadsheet],
    xlsx: ['📊', messages.spreadsheet],
    ppt: ['📽', messages.presentation],
    pptx: ['📽', messages.presentation],
    js: ['</>', messages.code],
    ts: ['</>', messages.code],
    py: ['</>', messages.code],
    json: ['{ }', messages.data],
    apk: ['📦', messages.app],
    exe: ['⚙', messages.application],
  };
  const knownType = mimeType === 'application/pdf'
    ? 'pdf'
    : mimeType.startsWith('text/')
      ? 'txt'
      : mimeType.includes('spreadsheet')
        ? 'xlsx'
        : mimeType.includes('presentation')
          ? 'pptx'
          : '';
  const fallback = knownType ? types[knownType] : ['📦', messages.file];
  const [icon, label] = types[extension] || fallback;
  showTypeCard(icon, label);
}
