import Sidebar from '../components/Sidebar.js';

export default function Terminal() {
  return `
    ${Sidebar()}
    <div class="main">
      <h2 style="letter-spacing: -1px;">TERMINAL PORTAL</h2>
      <div class="card" style="background: black; border-radius: 12px; font-family: monospace;">
        <p style="color: #10b981;">$ system_init: contact_protocol_online</p>
        <p style="color: #a1a1aa;">Enter message to transmit...</p>
        <textarea class="terminal-input" style="width: 100%; height: 200px; padding: 0; margin-top: 10px;" placeholder="_"></textarea>
        <button style="margin-top: 20px; background: #10b981; color: black;">TRANSMIT DATA</button>
      </div>
    </div>
  `;
}