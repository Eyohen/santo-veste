import { useState } from 'react';
import { ImagePlus, Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { upload } from '../../api/client';
import { useFetch, useMutation } from './useAdminData';
import { Gate, Modal, imgSrc, listOf } from './ui';

export default function Categories() {
  const f = useFetch('/admin/categories');
  const [mutate, saving] = useMutation();
  const [editing, setEditing] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const rows = listOf(f.data, 'categories');

  const save = async (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = { name: d.get('name').trim(), sortOrder: Number(d.get('sortOrder') || 0), imageUrl };
    const res = await mutate(editing.id ? `/admin/categories/${editing.id}` : '/admin/categories', { method: editing.id ? 'PUT' : 'POST', body }, `Category ${editing.id ? 'updated' : 'created'}`);
    if (res) { setEditing(null); f.reload(); }
  };
  const open = (r) => { setImageUrl(r.imageUrl || ''); setEditing(r); };
  const onFile = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('That image is larger than 10 MB.'); return; }
    setUploading(true);
    try { const { url } = await upload('/admin/uploads', file); setImageUrl(url); } catch (err) { toast.error(err.message); }
    setUploading(false);
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete the ${r.name} category?`)) return;
    const res = await mutate(`/admin/categories/${r.id}`, { method: 'DELETE' }, `${r.name} deleted`);
    if (res) f.reload();
  };

  return <>
    <div className="delivery-note"><div><Tags size={22}/></div><p><b>Product categories</b><span>Categories appear in the product form and in the storefront menu, footer and the Shop by family section. A category can only be deleted once it has no products.</span></p><strong>{rows.length} categories</strong></div>
    <article className="panel table-panel">
      <div className="filterbar"><div/><button className="primary-btn" onClick={() => open({})}><Plus size={16}/> Add category</button></div>
      <Gate f={f} isEmpty={rows.length === 0} empty="No categories yet.">
        <div className="table-scroll"><table><thead><tr><th>Image</th><th>Name</th><th>Link</th><th>Products</th><th>Order</th><th/></tr></thead><tbody>
          {rows.map((r) => <tr key={r.id}><td>{r.imageUrl ? <img src={imgSrc(r.imageUrl)} alt="" width="40" height="50" style={{ objectFit: 'cover' }}/> : <small>No image</small>}</td><td><b>{r.name}</b></td><td>/shop/{r.slug}</td><td>{r.productCount}</td><td>{r.sortOrder}</td>
            <td><div className="row-actions"><button aria-label={`Edit ${r.name}`} onClick={() => open(r)}><Pencil size={15}/></button><button className="danger" aria-label={`Delete ${r.name}`} disabled={saving} onClick={() => remove(r)}><Trash2 size={15}/></button></div></td></tr>)}
        </tbody></table></div>
      </Gate>
    </article>
    {editing && <Modal title={editing.id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)}><form onSubmit={save} className="admin-form">
      <label>Name<input required name="name" maxLength={60} defaultValue={editing.name} placeholder="e.g. Hoodies" autoFocus/></label>
      <label>Order (lowest shows first)<input name="sortOrder" type="number" min="0" defaultValue={editing.sortOrder ?? rows.length}/></label>
      <div className="field-group"><span className="group-label">Image <small>· shown on the landing page. Portrait (3:4) photos work best</small></span>
        <div className="img-grid">
          {imageUrl && <div className="img-tile" style={{ width: 120, height: 160 }}><img src={imgSrc(imageUrl)} alt="" style={{ objectFit: 'cover' }}/></div>}
          <label className="img-add">{uploading ? <span>Uploading…</span> : <><ImagePlus size={22}/><span>{imageUrl ? 'Replace image' : 'Upload image'}</span></>}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFile} disabled={uploading}/></label>
        </div>
        <p className="form-hint">PNG, JPG, WEBP or GIF, up to 10 MB. Without one, the first product's photo is used.</p></div>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setEditing(null)}>Cancel</button><button className="primary-btn" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save category'}</button></div>
    </form></Modal>}
  </>;
}
