import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ensurePersonalBackup } from './lib/personal'
import { isPersonalSite } from './lib/site'

const root = createRoot(document.getElementById('root')!)

function renderApp() {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

function renderPersonalStatus(message: string) {
  root.render(
    <div className="wizard-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">个人入口</p>
          <h1>高考冲刺学习计划</h1>
          <p className="muted">{message}</p>
        </div>
      </section>
      <p className="privacy-note">数据只保存在你自己的设备上</p>
    </div>,
  )
}

async function boot() {
  if (!isPersonalSite()) {
    renderApp()
    return
  }

  renderPersonalStatus('正在导入你的备份文件…')
  try {
    await ensurePersonalBackup()
    renderApp()
  } catch {
    renderPersonalStatus('备份导入失败。请确认这个链接可以打开备份文件，然后刷新重试。')
  }
}

void boot()
