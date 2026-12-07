import { useState, FormEvent } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Pencil, Trash2, ShieldCheck, Lock } from 'lucide-react';
import { db, OWNER_EMAILS } from '../../firebase';
import { useCollection, remove } from '../data';
import { PageTitle, Panel, Btn, Drawer, F, Badge, Empty, useConfirm, useToast } from '../ui';

/**
 * Membres de l'équipe ayant accès à l'administration.
 * Chaque membre se connecte avec SON compte Google : on enregistre seulement son email et son rôle
 * (collection `staff`, document = email en minuscules). Aucun mot de passe.
 */
const blank = () => ({ name: '', email: '', role: 'editor' });

export default function UsersPage() {
  const { rows } = useCollection<any>('staff', 'email', 'asc');
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>(blank());
  const [busy, setBusy] = useState(false);
  const { confirm, node } = useConfirm(); const toast = useToast();
  const open = (u?: any) => { setForm(u ? { ...blank(), ...u } : blank()); setEditing(u || {}); };
  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    const email = String(form.email).trim().toLowerCase();
    try {
      if (editing?.id && editing.id !== email) await remove('staff', editing.id);
      await setDoc(doc(db, 'staff', email), { email, name: String(form.name).trim(), role: form.role, permissions: [], updatedAt: serverTimestamp() }, { merge: true });
      toast(editing?.id ? 'Accès mis à jour.' : 'Accès ajouté.'); setEditing(null);
    } catch (ex: any) { toast(ex?.message || 'Enregistrement impossible.', 'err'); } finally { setBusy(false); }
  };
  const del = async (u: any) => { if (await confirm(`Retirer l’accès de ${u.email} ?`)) { await remove('staff', u.id); toast('Accès retiré.'); } };
  return (
    <div>
      <PageTitle title="Utilisateurs" desc="Les personnes qui peuvent se connecter à cette administration avec leur compte Google." actions={<Btn onClick={() => open()}><Plus size={16} /> Ajouter un accès</Btn>} />
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 mb-3">
        {OWNER_EMAILS.map((email) => (
          <Panel key={email} className="p-5 flex items-start gap-4">
            <span className="w-11 h-11 rounded-full bg-ink text-saffron flex items-center justify-center font-display font-semibold">{email[0].toUpperCase()}</span>
            <div className="flex-1 min-w-0"><p className="font-semibold truncate">{email}</p><p className="text-xs text-mute">Administrateur principal</p><div className="mt-2"><Badge tone="saffron">Administrateur</Badge></div></div>
            <Lock size={14} className="text-mute mt-1" aria-label="Accès permanent" />
          </Panel>
        ))}
      </div>
      {rows.length === 0 ? <Empty text="Aucun autre membre pour l’instant. Ajoutez l’email Google d’un membre de l’équipe pour lui donner accès." /> : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {rows.map((u) => (
            <Panel key={u.id} className="p-5 flex items-start gap-4">
              <span className="w-11 h-11 rounded-full bg-ink text-saffron flex items-center justify-center font-display font-semibold">{(u.name || u.email || '?')[0].toUpperCase()}</span>
              <div className="flex-1 min-w-0"><p className="font-semibold truncate">{u.name || u.email}</p><p className="text-xs text-mute truncate">{u.email}</p><div className="mt-2"><Badge tone={u.role === 'admin' ? 'saffron' : 'sea'}>{u.role === 'admin' ? 'Administrateur' : 'Éditeur'}</Badge></div></div>
              <div className="flex gap-1"><button onClick={() => open(u)} className="h-9 w-9 rounded-full border border-ink/12 hover:border-ink flex items-center justify-center" aria-label="Modifier"><Pencil size={14} /></button><button onClick={() => del(u)} className="h-9 w-9 rounded-full text-logo-red hover:bg-logo-red/10 flex items-center justify-center" aria-label="Retirer l’accès"><Trash2 size={14} /></button></div>
            </Panel>
          ))}
        </div>
      )}
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Modifier l’accès' : 'Ajouter un accès'} footer={<><Btn variant="ghost" onClick={() => setEditing(null)}>Annuler</Btn><Btn onClick={() => (document.getElementById('user-form') as HTMLFormElement)?.requestSubmit()} disabled={busy}>Enregistrer</Btn></>}>
        <form id="user-form" onSubmit={save} className="grid gap-5">
          <F label="Nom"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex. Prof. Salma" /></F>
          <F label="Email du compte Google"><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="prenom.nom@gmail.com" /></F>
          <F label="Rôle"><select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="editor">Éditeur (actualités, événements, galerie, messages)</option><option value="admin">Administrateur (tout, y compris les accès)</option></select></F>
          <p className="text-xs text-mute inline-flex gap-2"><ShieldCheck size={14} className="shrink-0 mt-0.5" /> La personne se connecte avec « Se connecter avec Google », en utilisant exactement cet email. Aucun mot de passe à communiquer.</p>
        </form>
      </Drawer>
      {node}
    </div>
  );
}
