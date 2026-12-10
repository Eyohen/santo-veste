import { useState } from 'react';
import { ImagePlus, LayoutGrid, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { upload } from '../../api/client';
import { useFetch, useMutation } from './useAdminData';
import { Gate, Modal, Status, imgSrc, listOf } from './ui';

const SECTIONS = {
  pillar: { label: 'Faith · Identity · Heritage', noun: 'card', note: 'The three cards under “Faith. Identity. Heritage.” on the home page.' },
  custom: { label: 'Made for more than the everyday', noun: 'image', note: 'The images beside “Made for more than the everyday.” on the home page, shown three across.' },
  about: { label: 'About page', noun: 'photo', note: 'The photo beside “Who we are” on the About page. Add more than one and they crossfade, like the hero.' },
  lookbook: { label: 'Wear what you believe in', noun: 'photo', note: 'The photo mosaic under “Wear what you believe in.” The first two photos show tall, the third wide, the rest square; the pattern repeats.' },
};

export default function HomeSections() {
  const [section, setSection] = useState('pillar');
  const f = useFetch('/admin/home-tiles', { section });
  const [mutate, saving] = useMutation();
  const [editing, setEditing] = useState(null);
  const rows = listOf(f.data, 'tiles').filter((r) => r.section === section);
  const meta = SECTIONS[section];

  const remove = async (r) => {
    if (!window.confirm(`Remove this ${meta.noun}? It will no longer show on the home page.`)) return;
    const res = await mutate(`/admin/home-tiles/${r.id}`, { method: 'DELETE' }, 'Removed');
    if (res) f.reload();
  };

  return <>
    <div className="delivery-note"><div><LayoutGrid size={22}/></div><p><b>{meta.label}</b><span>{meta.note} Lowest order number shows first. If everything is removed or paused, the original content is shown instead.</span></p><strong>{rows.filter((r) => r.isActive).length} live</strong></div>
    <article className="panel table-panel">
      <div className="filterbar">
        <div className="tabs">{Object.entries(SECTIONS).map(([id, s]) => <button key={id} className={section === id ? 'active' : ''} onClick={() => setSection(id)}>{s.label}</button>)}</div>
        <button className="primary-btn" onClick={() => setEditing({ section })}><Plus size={16}/> Add {meta.noun}</button>
      </div>
      <Gate f={f} isEmpty={rows.length === 0} empty={`No ${meta.noun}s yet. The original content is showing.`}>
        <div className="table-scroll"><table><thead><tr><th>Image</th><th>{section === 'pillar' ? 'Text' : 'Description'}</th><th>Order</th><th>Status</th><th/></tr></thead><tbody>
          {rows.map((r) => <tr key={r.id}>
            <td><div className="product-cell"><img src={imgSrc(r.imageUrl)} alt="" style={{ width: 72, height: 90, objectFit: 'cover' }}/></div></td>
            <td>{section === 'pillar' ? <><b>{r.title}</b><br/><small>{(r.body || '').slice(0, 80)}</small></> : (r.alt || <small>No description</small>)}</td>
            <td>{r.sortOrder}</td><td><Status value={r.isActive ? 'Active' : 'Paused'}/></td>
            <td><div className="row-actions"><button aria-label="Edit" onClick={() => setEditing(r)}><Pencil size={15}/></button><button className="danger" aria-label="Remove" disabled={saving} onClick={() => remove(r)}><Trash2 size={15}/></button></div></td></tr>)}
        </tbody></table></div>
      </Gate>
    </article>
    {editing && <TileModal key={editing.id || 'new'} tile={editing} nextOrder={rows.length} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); f.reload(); }}/>}
  </>;
}

function TileModal({ tile, nextOrder, onClose, onSaved }) {
  const isPillar = tile.section === 'pillar';
  const [form, setForm] = useState({
    section: tile.section, imageUrl: tile.imageUrl || '', alt: tile.alt || '', title: tile.title || '', body: tile.body || '',
    sortOrder: tile.sortOrder ?? nextOrder, isActive: tile.isActive !== false,
  });
  const [uploading, setUploading] = useState(false);
  const [mutate, saving] = useMutation();
  const set = (p) => setForm((s) => ({ ...s, ...p }));

  const onFile = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('That image is larger than 10 MB.'); return; }
    setUploading(true);
    try { const { url } = await upload('/admin/uploads', file); set({ imageUrl: url }); } catch (err) { toast.error(err.message); }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.imageUrl) { toast.error('Upload an image first.'); return; }
    if (isPillar && !form.title.trim()) { toast.error('Enter a title.'); return; }
    const body = { ...form, sortOrder: Number(form.sortOrder || 0) };
    const res = await mutate(tile.id ? `/admin/home-tiles/${tile.id}` : '/admin/home-tiles', { method: tile.id ? 'PUT' : 'POST', body }, tile.id ? 'Updated' : 'Added');
    if (res) onSaved();
  };

  return <Modal title={`${tile.id ? 'Edit' : 'Add'} ${isPillar ? 'card' : 'photo'}`} onClose={onClose} size="xl">
    <form onSubmit={submit} className="admin-form">
      <div className="field-group"><span className="group-label">Image <small>· {isPillar ? 'portrait (4:5) photos work best' : 'any orientation; it is cropped to fit'}</small></span>
        <div className="img-grid">
          {form.imageUrl && <div className="img-tile" style={{ width: 160, height: 200 }}><img src={imgSrc(form.imageUrl)} alt="" style={{ objectFit: 'cover' }}/></div>}
          <label className="img-add">{uploading ? <span>Uploading…</span> : <><ImagePlus size={22}/><span>{form.imageUrl ? 'Replace image' : 'Upload image'}</span></>}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFile} disabled={uploading}/></label>
        </div>
        <p className="form-hint">PNG, JPG, WEBP or GIF, up to 10 MB.</p></div>
      {isPillar && <>
        <label>Title<input value={form.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Faith"/></label>
        <label>Body<textarea rows={5} value={form.body} maxLength={1000} onChange={(e) => set({ body: e.target.value })}/></label>
      </>}
      <label>Image description (for screen readers)<input value={form.alt} maxLength={300} onChange={(e) => set({ alt: e.target.value })} placeholder="e.g. A man in a black tee on pale concrete steps"/></label>
      <div className="form-row">
        <label>Order (lowest shows first)<input type="number" min="0" value={form.sortOrder} onChange={(e) => set({ sortOrder: e.target.value })}/></label>
        <div className="check-row"><label className="check"><input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })}/> Active (visible on the home page)</label></div>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save'}</button></div>
    </form>
  </Modal>;
}
