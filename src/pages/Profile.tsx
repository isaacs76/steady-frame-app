import { User, Mail, Target, Activity, ChevronRight, LogOut, Settings, CreditCard } from "lucide-react";

const profileData = {
  name: "Utilisateur",
  email: "—",
  objective: "Perte de gras",
  activity: "Modéré",
  weight: "80 kg",
  height: "178 cm",
  memberSince: "Avril 2026",
};

const menuItems = [
  { icon: Settings, label: "Paramètres", desc: "Modifier ton profil" },
  { icon: CreditCard, label: "Abonnement", desc: "Gérer ton plan" },
  { icon: LogOut, label: "Déconnexion", desc: "Se déconnecter" },
];

const Profile = () => {
  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Mon profil</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Ton espace personnel</p>
      </div>

      {/* Avatar & Name */}
      <div className="glass-card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{profileData.name}</p>
          <p className="text-xs text-muted-foreground">Membre depuis {profileData.memberSince}</p>
        </div>
      </div>

      {/* Info Cards */}
      <div className="glass-card p-4 space-y-3">
        <h2 className="text-sm font-semibold">Informations</h2>
        {[
          { icon: Mail, label: "Email", value: profileData.email },
          { icon: Target, label: "Objectif", value: profileData.objective },
          { icon: Activity, label: "Activité", value: profileData.activity },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
            <span className="text-xs font-medium">{item.value}</span>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-3.5 text-center">
          <p className="text-lg font-bold">{profileData.weight}</p>
          <p className="text-[10px] text-muted-foreground">Poids actuel</p>
        </div>
        <div className="glass-card p-3.5 text-center">
          <p className="text-lg font-bold">{profileData.height}</p>
          <p className="text-[10px] text-muted-foreground">Taille</p>
        </div>
      </div>

      {/* Menu */}
      <div className="glass-card divide-y divide-border/30">
        {menuItems.map((item) => (
          <button key={item.label} className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors">
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default Profile;
