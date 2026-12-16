import React, { useRef, useState } from 'react'
import { person } from './data'

export default function ContactForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const inFlight = useRef(false)
  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]))
    if (values._gotcha) { setStatus('Unable to submit. Please use a direct contact link.'); return }
    if (!form.reportValidity() || ['name', 'email', 'subject', 'message'].some(key => !values[key])) {
      setStatus('Please complete all fields and enter a valid email address.')
      return
    }
    if (!person.contactEndpoint) {
      if (person.email) {
        const subject = encodeURIComponent(values.subject)
        const body = encodeURIComponent(`${values.message}\n\n${values.name}\n${values.email}`.replace(/\n/g, '\r\n'))
        window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`
        setStatus('Send the draft from your email app.')
      } else {
        try {
          await navigator.clipboard.writeText(`Subject: ${values.subject}\n\n${values.message}\n\n${values.name}\n${values.email}`)
          setStatus('Letter copied. Paste it into your LinkedIn message.')
        } catch {
          setStatus('Copy failed. You can select your message and copy it manually.')
        }
      }
      return
    }
    inFlight.current = true
    setSending(true)
    setStatus('')
    try {
      const response = await fetch(person.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(values), signal: AbortSignal.timeout(15000) })
      if (response.status === 429) {
        setStatus('Too many messages right now. Please wait a moment and try again.')
        return
      }
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Delivery rejected')
      if (response.headers.get('content-type')?.includes('application/json')) {
        const result = await response.json()
        if (result?.success === false || result?.ok === false || result?.error || result?.errors?.length) throw new Error('Delivery rejected')
      }
      form.reset()
      setStatus('Your letter has been sent. Thank you!')
    } catch {
      setStatus('Unable to send your message. Please try again or use a direct contact link.')
    } finally {
      inFlight.current = false
      setSending(false)
    }
  }
  return <form className="contact-form" onSubmit={submit} aria-label="Send a message">
    <label>Your name<input name="name" autoComplete="name" required maxLength={120} /></label>
    <label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label className="finale-form-wide">Subject<input name="subject" required maxLength={160} /></label>
    <label className="finale-form-wide">Your message<textarea name="message" required rows={5} maxLength={5000} /></label>
    <div hidden><label>Website<input name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>
    <div className="finale-form-wide actions">
      <button type="submit" className="button primary" disabled={sending}>{sending ? 'Sending…' : person.contactEndpoint ? 'Send the letter' : person.email ? 'Open email draft' : 'Copy the letter'} <span aria-hidden="true">↗</span></button>
      <p role="status">{status}</p>
    </div>
  </form>
}
