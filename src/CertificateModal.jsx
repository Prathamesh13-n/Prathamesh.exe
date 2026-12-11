import React, { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { DetailDialog, External, Photo } from './ui'

export default function CertificateModal({ entry, opener, close }) {
  const [zoom, setZoom] = useState(1)
  const certificate = entry.certificate
  const isPdf = certificate.type === 'pdf' || /\.pdf(?:$|[?#])/i.test(certificate.src)
  return <DetailDialog opener={opener} onClose={close} className="experience-certificate">
    <h2 id="detail-title">{entry.company} certificate</h2>
    <p>{entry.roles.join(' / ')}</p>
    <p className="certificate-meta">{certificate.title || entry.duration}{certificate.date && ' · ' + certificate.date}</p>
    <div className="actions certificate-actions">
      {!isPdf && <>
        <button className="icon" type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .25))}><Minus size={18} /></button>
        <span role="status">Zoom {Math.round(zoom * 100)}%</span>
        <button className="icon" type="button" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(value => Math.min(3, value + .25))}><Plus size={18} /></button>
      </>}
      {isPdf && <External href={certificate.src}>Open PDF</External>}
      <External href={certificate.verify}>Verify certificate</External>
    </div>
    {isPdf ? <iframe className="certificate-pdf" title={entry.company + ' certificate PDF'} src={certificate.src} />
      : <div className="certificate-document" tabIndex={0} role="region" aria-label="Certificate image">
        <div style={{ width: zoom * 100 + '%' }}><Photo image={{ ...certificate, alt: certificate.alt || entry.company + ' internship certificate' }} eager /></div>
      </div>}
  </DetailDialog>
}
