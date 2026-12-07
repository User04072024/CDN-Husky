const dropArea = document.getElementById('drop-area');
const uploadForm = document.querySelector('.upload-box form');
const fileInput = document.getElementById('input');
const uploadButton = document.getElementById('upload');
const expirationSelect = document.getElementById('expiresIn');
const permanentHelp = document.getElementById('permanent-help');
const uploading = document.getElementById('uploading');
const uploadStatus = document.getElementById('upload-status');
const uploadProgress = document.getElementById('upload-progress');
const messages = window.uploadMessages;

function formatMessage(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

function getPermanentAccessPath() {
  if (uploadForm.dataset.authenticated !== 'true') return '/login?next=permanent';
  if (uploadForm.dataset.permanentEnabled !== 'true') return '/account?payment=required';
  return null;
}

function updatePermanentHelp() {
  permanentHelp.hidden = expirationSelect.value !== 'never';
}

function showUploadError(message) {
  uploading.style.display = 'block';
  uploadStatus.textContent = message;
  uploadProgress.hidden = true;
}

async function readApiResponse(response, action) {
  const body = await response.text();
  let result;
  try {
    result = JSON.parse(body);
  } catch {
    throw new Error(
      formatMessage(messages.prepareFailed, { action, status: response.status })
    );
  }
  if (!response.ok || !result.status) {
    const reference = result.requestId ? formatMessage(messages.reference, { requestId: result.requestId }) : '';
    throw new Error(`${result.message || formatMessage(messages.actionFailed, { action, status: response.status })}${reference}`);
  }
  return result;
}

async function uploadFile(file) {
  const contentType = file.type || 'application/octet-stream';
  uploading.style.display = 'block';
  uploadProgress.hidden = false;
  uploadProgress.value = 0;
  uploadStatus.textContent = messages.preparing;

  try {
    const presignResponse = await fetch('/api/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType,
        size: file.size,
        expiresIn: expirationSelect.value,
      }),
    });
    const presignResult = await readApiResponse(presignResponse, messages.prepareAction);

    await new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('PUT', presignResult.data.uploadUrl);
      Object.entries(presignResult.data.uploadHeaders).forEach(([name, value]) => {
        request.setRequestHeader(name, value);
      });
      request.upload.addEventListener('progress', (event) => {
        if (!event.lengthComputable) return;
        const percent = Math.round((event.loaded / event.total) * 100);
        uploadProgress.value = percent;
        uploadStatus.textContent = formatMessage(messages.uploading, { percent });
      });
      request.addEventListener('load', () => {
        if (request.status >= 200 && request.status < 300) {
          resolve();
        } else {
          let detail = '';
          try {
            const responseXml = new DOMParser().parseFromString(request.responseText, 'application/xml');
            detail = responseXml.querySelector('Code')?.textContent
              || responseXml.querySelector('Message')?.textContent
              || '';
          } catch {
            detail = '';
          }
          reject(new Error(
            detail
              ? formatMessage(messages.rejectedWithDetail, { status: request.status, detail })
              : formatMessage(messages.rejected, { status: request.status })
          ));
        }
      });
      request.addEventListener('error', () => reject(new Error(
        messages.networkError
      )));
      request.addEventListener('abort', () => reject(new Error(messages.cancelled)));
      request.send(file);
    });

    uploadStatus.textContent = messages.saving;
    const completeResponse = await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ intentId: presignResult.data.intentId }),
    });
    const completeResult = await readApiResponse(completeResponse, messages.saveAction);
    window.location.assign(completeResult.data.pageUrl);
  } catch (error) {
    showUploadError(error.message || messages.failed);
  }
}

function beginUpload(files) {
  if (!files || files.length === 0) return;

  const accessPath = expirationSelect.value === 'never' ? getPermanentAccessPath() : null;
  if (accessPath) {
    window.location.assign(accessPath);
    return;
  }

  uploadFile(files[0]);
}

uploadButton.addEventListener('click', (event) => {
  event.preventDefault();
  const accessPath = expirationSelect.value === 'never' ? getPermanentAccessPath() : null;
  if (accessPath) {
    window.location.assign(accessPath);
    return;
  }
  fileInput.click();
});

fileInput.addEventListener('change', () => {
  beginUpload(fileInput.files);
});

expirationSelect.addEventListener('change', updatePermanentHelp);
updatePermanentHelp();

dropArea.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropArea.classList.add('dragover');
});

dropArea.addEventListener('dragleave', () => {
  dropArea.classList.remove('dragover');
});

dropArea.addEventListener('drop', (event) => {
  event.preventDefault();
  dropArea.classList.remove('dragover');
  beginUpload(event.dataTransfer.files);
});
