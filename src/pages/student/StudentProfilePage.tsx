import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Briefcase,
  Edit2,
  Save,
  X,
  UserPlus
} from 'lucide-react';
import api from '../../services/api';

const StudentProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Editable fields
  const [editData, setEditData] = useState({
    phone: '',
    address: '',
    parentContact: '',
    emergencyContact: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setProfile(res.data.data.student);
          setEditData({
            phone: res.data.data.student.phone || '',
            address: res.data.data.student.address || '',
            parentContact: res.data.data.student.parentContact || '',
            emergencyContact: res.data.data.student.emergencyContact || ''
          });
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/students/${profile.id}`, editData);
      if (res.data.success) {
        setProfile(res.data.data);
        setIsEditing(false);
        alert('Profile updated successfully!');
      }
    } catch (err) {
      console.error('Save failed:', err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
     return (
       <div className="py-24 text-center animate-pulse">
          <User size={48} className="mx-auto text-md-outline/20 mb-4" />
          <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Accessing Dossier...</p>
       </div>
     );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Personal Dossier</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Manage your secure identity and institutional records.</p>
        </div>
        <Button 
          variant={isEditing ? 'outline' : 'primary'}
          onClick={() => setIsEditing(!isEditing)}
          className="rounded-2xl px-8"
        >
          {isEditing ? <><X size={18} className="mr-2" /> Cancel</> : <><Edit2 size={18} className="mr-2" /> Adjust Identity</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Identity Card */}
         <div className="lg:col-span-1 space-y-6">
            <Card className="text-center p-8 bg-md-surface-container relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                  <Briefcase size={80} className="-rotate-12" />
               </div>
               <div className="relative z-10">
                  <div className="w-24 h-24 rounded-[40px] bg-md-primary text-white flex items-center justify-center font-black text-4xl shadow-2xl shadow-md-primary/30 mx-auto mb-6">
                    {profile?.firstName[0]}
                  </div>
                  <h3 className="text-2xl font-black text-md-on-background">{profile?.firstName} {profile?.lastName}</h3>
                  <p className="text-md-primary font-bold mt-1 uppercase tracking-widest text-xs">{profile?.rollNumber || 'CRA-X-2026'}</p>
                  
                  <div className="mt-8 pt-8 border-t border-md-outline/10 space-y-4">
                     <div className="flex items-center gap-3 text-left">
                        <div className="w-8 h-8 rounded-xl bg-md-surface-container-high flex items-center justify-center text-md-outline/60">
                           <Calendar size={14} />
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase text-md-outline/40">Joined</p>
                           <p className="text-xs font-bold text-md-on-surface-variant">{new Date(profile?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-3 text-left">
                        <div className="w-8 h-8 rounded-xl bg-md-surface-container-high flex items-center justify-center text-md-outline/60">
                           <UserPlus size={14} />
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase text-md-outline/40">Class Context</p>
                           <p className="text-xs font-bold text-md-on-surface-variant">{profile?.class?.name || 'Class 10-A'}</p>
                        </div>
                     </div>
                  </div>
               </div>
            </Card>

            <Card title="Security Information">
               <div className="space-y-4 mt-2">
                  <p className="text-xs text-md-on-surface-variant leading-relaxed opacity-60">Authentication status is verified through institution SSO.</p>
                  <Button variant="outline" className="w-full text-xs font-black uppercase tracking-widest py-4 border-md-outline/10 rounded-2xl">
                     Rotate Access Key
                  </Button>
               </div>
            </Card>
         </div>

         {/* Detailed Info */}
         <div className="lg:col-span-2">
            <Card title="Core Record Information">
               <form onSubmit={handleSave} className="space-y-8 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 ml-1">Canonical Identity</label>
                        <div className="h-14 px-5 bg-md-surface-container-high rounded-[22px] border border-md-outline/5 flex items-center gap-3 opacity-60 grayscale cursor-not-allowed">
                           <User size={18} className="text-md-outline/40" />
                           <span className="text-sm font-bold text-md-on-background">{profile?.firstName} {profile?.lastName}</span>
                        </div>
                     </div>
                     <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 ml-1">Credential Link</label>
                        <div className="h-14 px-5 bg-md-surface-container-high rounded-[22px] border border-md-outline/5 flex items-center gap-3 opacity-60 grayscale cursor-not-allowed">
                           <Mail size={18} className="text-md-outline/40" />
                           <span className="text-sm font-bold text-md-on-background">{profile?.user.email}</span>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                     <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 ml-1">Physical Location</label>
                     <div className={`relative group ${!isEditing ? 'opacity-80' : ''}`}>
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-md-outline/40 group-hover:text-md-primary transition-colors">
                           <MapPin size={18} />
                        </div>
                        <input 
                           disabled={!isEditing}
                           value={editData.address}
                           onChange={(e) => setEditData({...editData, address: e.target.value})}
                           placeholder="Primary residential address..."
                           className="w-full h-14 pl-12 pr-5 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] focus:ring-4 focus:ring-md-primary/10 transition-all font-bold text-sm tracking-tight outline-none"
                        />
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 ml-1">Primary Telecom</label>
                        <div className={`relative group ${!isEditing ? 'opacity-80' : ''}`}>
                           <div className="absolute left-5 top-1/2 -translate-y-1/2 text-md-outline/40 group-hover:text-md-primary transition-colors">
                              <Phone size={18} />
                           </div>
                           <input 
                              disabled={!isEditing}
                              value={editData.phone}
                              onChange={(e) => setEditData({...editData, phone: e.target.value})}
                              placeholder="+91 00000-00000"
                              className="w-full h-14 pl-12 pr-5 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] focus:ring-4 focus:ring-md-primary/10 transition-all font-bold text-sm tracking-tight outline-none"
                           />
                        </div>
                     </div>
                     <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 ml-1">Guardian Hash</label>
                        <div className={`relative group ${!isEditing ? 'opacity-80' : ''}`}>
                           <div className="absolute left-5 top-1/2 -translate-y-1/2 text-md-outline/40 group-hover:text-md-primary transition-colors">
                              <Phone size={18} />
                           </div>
                           <input 
                              disabled={!isEditing}
                              value={editData.parentContact}
                              onChange={(e) => setEditData({...editData, parentContact: e.target.value})}
                              placeholder="Parental contact sequence..."
                              className="w-full h-14 pl-12 pr-5 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] focus:ring-4 focus:ring-md-primary/10 transition-all font-bold text-sm tracking-tight outline-none"
                           />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                     <label className="text-[10px] font-black uppercase tracking-widest text-md-error/50 ml-1">Critical Response Protocol (Emergency)</label>
                     <div className={`relative group ${!isEditing ? 'opacity-80' : ''}`}>
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-md-error/40 group-hover:text-md-error transition-colors">
                           <Phone size={18} />
                        </div>
                        <input 
                           disabled={!isEditing}
                           value={editData.emergencyContact}
                           onChange={(e) => setEditData({...editData, emergencyContact: e.target.value})}
                           placeholder="Emergency hotline..."
                           className="w-full h-14 pl-12 pr-5 bg-md-surface-container-high border border-md-error/10 rounded-[22px] focus:ring-4 focus:ring-md-error/10 transition-all font-bold text-sm tracking-tight outline-none text-md-error"
                        />
                     </div>
                  </div>

                  {isEditing && (
                     <div className="pt-6 animate-slideUp">
                        <Button 
                           type="submit" 
                           isLoading={saving}
                           className="w-full h-15 rounded-[24px] shadow-2xl shadow-md-primary/30 font-black uppercase tracking-[0.2em] text-xs py-5"
                        >
                           <Save size={20} className="mr-2" /> Commit Identity Changes
                        </Button>
                     </div>
                  )}
               </form>
            </Card>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="p-6 rounded-[32px] bg-md-surface-container border border-md-outline/5 hover:border-md-primary/20 transition-all group">
                  <h4 className="text-xs font-black uppercase tracking-widest text-md-primary mb-4">Enrollment Signature</h4>
                  <p className="text-[10px] font-mono leading-relaxed opacity-60 group-hover:opacity-100 transition-opacity">
                     SIGNED_BY_ADMIN: 0x82...f9a<br />
                     CERTIFICATE_HASH: sha256:4428...12d<br />
                     VALID_TILL: MAY_2028
                  </p>
               </div>
               <div className="p-6 rounded-[32px] bg-md-surface-container-high flex items-center justify-center text-center cursor-pointer hover:bg-md-primary/5 border border-md-outline/5 transition-all">
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/40">Student Status</p>
                     <p className="text-sm font-black text-green-600 mt-1 uppercase">Fully Compliant</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default StudentProfilePage;
