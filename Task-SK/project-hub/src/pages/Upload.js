import { Card } from '../components/Card.js';
import Sidebar from '../components/Sidebar.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Upload() {
  return `
    ${Sidebar()}
    <div class="main">
      <h2 style="letter-spacing: -1px; font-weight: 800;">MEDIA UPLINK</h2>
      <div class="form-stack">
        <input id="upTitle" placeholder="PROJECT NAME">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
          <input id="upYoutube" placeholder="YouTube URL">
          <input id="upInsta" placeholder="Instagram URL">
          <input id="upGoogle" placeholder="Google / Documentation URL">
          <input id="upOther" placeholder="Other Generic URL">
        </div>
        <div style="border: 1px dashed var(--border); padding: 1rem; border-radius: 12px; text-align: center;">
          <p style="font-size: 0.8rem; color: var(--text-muted);">Simulated Photo Uplink</p>
          <input type="file" id="upPhoto" accept="image/*" style="display: none;" onchange="window.handlePreview(this)">
          <button onclick="document.getElementById('upPhoto').click()" style="background: rgba(255,255,255,0.05); color: white; box-shadow: none;">Select Photos</button>
          <div id="photoPreviewContainer" style="margin-top: 1rem; display: none;">
            <img id="imgPreview" src="" style="max-width: 100%; max-height: 200px; border-radius: 8px; border: 1px solid var(--border); object-fit: contain;">
          </div>
        </div>
        <button onclick="addUpload()">TRANSMIT TO VAULT</button>
      </div>

      <div class="list-container">
        ${state.uploads.map((up, idx) => Card(`
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h3 style="margin: 0; color: var(--primary);">${up.title}</h3>
              <button onclick="deleteUpload(${idx})" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 0.3rem 0.6rem;">Remove</button>
            </div>
            ${up.image ? `<img src="${up.image}" style="width: 100%; max-height: 250px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 10px;">` : ''}
            <div style="display: flex; flex-wrap: wrap; gap: 10px; font-size: 0.8rem;">
              ${up.yt ? `<a href="${up.yt}" target="_blank" style="color: #ff0000;">YouTube</a>` : ''}
              ${up.insta ? `<a href="${up.insta}" target="_blank" style="color: #e1306c;">Instagram</a>` : ''}
              ${up.google ? `<a href="${up.google}" target="_blank" style="color: #4285f4;">Documentation</a>` : ''}
              ${up.other ? `<a href="${up.other}" target="_blank" style="color: var(--text-muted);">External Link</a>` : ''}
            </div>
            <p style="font-size: 0.7rem; color: var(--text-muted); font-style: italic;">Media Status: Synchronized</p>
          </div>
        `)).join('')}
      </div>
    </div>
  `;
}

window.addUpload = function () {
  const title = document.getElementById('upTitle');
  const yt = document.getElementById('upYoutube');
  const insta = document.getElementById('upInsta');
  const google = document.getElementById('upGoogle');
  const other = document.getElementById('upOther');
  const previewImg = document.getElementById('imgPreview');

  if (title.value) {
    const imageData = (previewImg.src && previewImg.src.startsWith('data:')) ? previewImg.src : null;

    state.uploads.unshift({
      title: title.value,
      yt: yt.value,
      insta: insta.value,
      google: google.value,
      other: other.value,
      image: imageData
    });
    
    title.value = '';
    yt.value = '';
    insta.value = '';
    google.value = '';
    other.value = '';
    previewImg.src = '';
    document.getElementById('photoPreviewContainer').style.display = 'none';
    
    save('uploads', state.uploads);
    window.renderApp();
  }
};

window.handlePreview = function (input) {
  const file = input.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const container = document.getElementById('photoPreviewContainer');
      const img = document.getElementById('imgPreview');
      img.src = e.target.result;
      container.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
};

window.deleteUpload = function (i) {
  state.uploads.splice(i, 1);
  save('uploads', state.uploads);
  window.renderApp();
};