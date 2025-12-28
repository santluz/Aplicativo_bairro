
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Store, 
  Users, 
  LayoutDashboard, 
  PlusCircle, 
  MapPin, 
  Phone, 
  Clock, 
  ShoppingBag, 
  Camera,
  ChevronRight,
  Search,
  ArrowLeft,
  Sparkles,
  Trash2,
  Pencil,
  ShieldCheck,
  ShieldAlert,
  Instagram,
  Download,
  Filter
} from 'lucide-react';
import { AppView, Client, Shop } from './types';
import { geminiService } from './services/geminiService';

// Mock data initialization
const INITIAL_SHOPS: Shop[] = [
  {
    id: '1',
    name: 'Padaria Central',
    address: 'Rua das Flores, 123',
    neighborhood: 'Centro',
    segment: 'Alimentação',
    contact: '(11) 98888-7777',
    instagram: '@padariacentral',
    description: 'Os melhores pães e doces do bairro há 20 anos.',
    photos: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400'],
    productPhotos: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400'],
    hours: {
      monday: '06:00 - 20:00', tuesday: '06:00 - 20:00', wednesday: '06:00 - 20:00',
      thursday: '06:00 - 20:00', friday: '06:00 - 20:00', saturday: '07:00 - 18:00',
      sunday: '07:00 - 12:00'
    },
    createdAt: Date.now()
  }
];

const EMPTY_SHOP_FORM: Partial<Shop> = {
  name: '', address: '', neighborhood: '', segment: '', contact: '', instagram: '', description: '',
  photos: [], productPhotos: [],
  hours: {
    monday: '08:00 - 18:00', tuesday: '08:00 - 18:00', wednesday: '08:00 - 18:00',
    thursday: '08:00 - 18:00', friday: '08:00 - 18:00', saturday: '08:00 - 12:00',
    sunday: 'Fechado'
  }
};

export default function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [shops, setShops] = useState<Shop[]>(INITIAL_SHOPS);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('Todos');
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingShopId, setEditingShopId] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Form states
  const [clientForm, setClientForm] = useState({ name: '', whatsapp: '', neighborhood: '' });
  const [shopForm, setShopForm] = useState<Partial<Shop>>(EMPTY_SHOP_FORM);

  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const neighborhoods = useMemo(() => {
    const list = Array.from(new Set(shops.map(s => s.neighborhood))).filter(Boolean);
    return ['Todos', ...list.sort()];
  }, [shops]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert('Para instalar: Toque no ícone de compartilhar do seu navegador e selecione "Adicionar à Tela de Início".');
    }
  };

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newClient: Client = {
      ...clientForm,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    };
    setClients([...clients, newClient]);
    setClientForm({ name: '', whatsapp: '', neighborhood: '' });
    alert('Cliente cadastrado com sucesso!');
    setView('dashboard');
  };

  const handleShopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingShopId) {
      setShops(prev => prev.map(s => s.id === editingShopId ? { ...s, ...(shopForm as Shop) } : s));
      alert('Comércio atualizado com sucesso!');
    } else {
      const newShop: Shop = {
        ...(shopForm as Shop),
        id: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now()
      };
      setShops([...shops, newShop]);
      alert('Comércio cadastrado com sucesso!');
    }
    
    setEditingShopId(null);
    setShopForm(EMPTY_SHOP_FORM);
    setView('dashboard');
  };

  const handleDeleteShop = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Tem certeza que deseja excluir este comércio?')) {
      setShops(prev => prev.filter(s => s.id !== id));
    }
  };

  const startEditingShop = (shop: Shop, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingShopId(shop.id);
    setShopForm(shop);
    setView('shop-reg');
  };

  const generateAIdescription = async () => {
    if (!shopForm.name || !shopForm.segment) {
      alert('Por favor, preencha o nome e o segmento primeiro.');
      return;
    }
    setIsGeneratingDesc(true);
    const desc = await geminiService.generateShopDescription(shopForm.name, shopForm.segment);
    setShopForm(prev => ({ ...prev, description: desc }));
    setIsGeneratingDesc(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'photos' | 'productPhotos') => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setShopForm(prev => ({
          ...prev,
          [type]: [...(prev[type] || []), base64String]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const renderDashboard = () => (
    <div className="space-y-6 pb-24">
      <header className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Comércios do Bairro</h1>
          <p className="text-slate-400 text-sm">Bem-vindo ao Lojas dos Bairros</p>
        </div>
        <button 
          onClick={() => setIsAdmin(!isAdmin)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all border ${isAdmin ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
        >
          {isAdmin ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
          {isAdmin ? 'Admin Ativo' : 'Modo Visitante'}
        </button>
      </header>

      <button 
        onClick={handleInstallClick}
        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-2xl shadow-lg shadow-emerald-900/20 text-white active:scale-[0.98] transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <Download size={20} />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">Instalar Aplicativo</p>
            <p className="text-[10px] text-emerald-100 opacity-80">Acesso rápido na tela de início</p>
          </div>
        </div>
        <ChevronRight size={18} />
      </button>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setView('client-reg')}
          className="flex flex-col items-center justify-center p-6 bg-slate-900 rounded-2xl shadow-sm border border-slate-800 transition-all hover:border-indigo-500 active:scale-95 group"
        >
          <div className="p-3 bg-indigo-500/10 rounded-xl mb-3 text-indigo-400 group-hover:bg-indigo-500/20 transition-colors">
            <Users size={24} />
          </div>
          <span className="text-sm font-semibold text-slate-200">Novo Cliente</span>
        </button>
        <button 
          onClick={() => {
            setEditingShopId(null);
            setShopForm(EMPTY_SHOP_FORM);
            setView('shop-reg');
          }}
          className="flex flex-col items-center justify-center p-6 bg-slate-900 rounded-2xl shadow-sm border border-slate-800 transition-all hover:border-emerald-500 active:scale-95 group"
        >
          <div className="p-3 bg-emerald-500/10 rounded-xl mb-3 text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
            <Store size={24} />
          </div>
          <span className="text-sm font-semibold text-slate-200">Nova Loja</span>
        </button>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 p-6 rounded-3xl text-white shadow-xl shadow-indigo-900/20 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="font-semibold text-lg mb-1 text-white">Resumo da Comunidade</h3>
          <p className="text-indigo-100 text-sm mb-4">Gerencie as conexões locais.</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-indigo-300 uppercase tracking-wider mb-1">Lojas</p>
              <p className="text-2xl font-bold">{shops.length}</p>
            </div>
            <div>
              <p className="text-xs text-indigo-300 uppercase tracking-wider mb-1">Clientes</p>
              <p className="text-2xl font-bold">{clients.length}</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-200">Destaques do Bairro</h2>
          <button onClick={() => setView('shop-list')} className="text-indigo-400 text-sm font-medium hover:text-indigo-300">Ver todas</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 no-scrollbar">
          {shops.slice(0, 3).map(shop => (
            <div key={shop.id} className="min-w-[280px] bg-slate-900 rounded-2xl shadow-sm border border-slate-800 overflow-hidden relative group">
              {isAdmin && (
                <div className="absolute top-2 right-2 z-20 flex gap-2">
                  <button 
                    onClick={(e) => startEditingShop(shop, e)}
                    className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg active:scale-90 transition-all"
                  >
                    <Pencil size={14} />
                  </button>
                  <button 
                    onClick={(e) => handleDeleteShop(shop.id, e)}
                    className="p-2 bg-rose-600 rounded-lg text-white shadow-lg active:scale-90 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
              <img 
                src={shop.photos[0] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400'} 
                alt={shop.name} 
                className="w-full h-32 object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-4">
                <h4 className="font-bold text-slate-100">{shop.name}</h4>
                <div className="flex items-center text-xs text-slate-400 mt-1">
                  <ShoppingBag size={12} className="mr-1 text-indigo-400" /> {shop.segment}
                </div>
                <div className="flex items-center text-xs text-slate-400 mt-1">
                  <MapPin size={12} className="mr-1 text-indigo-400" /> {shop.neighborhood}
                </div>
                {shop.instagram && (
                  <div className="flex items-center text-[10px] text-slate-500 mt-1">
                    <Instagram size={10} className="mr-1 text-pink-500" /> {shop.instagram}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderClientReg = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => setView('dashboard')} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-slate-50">Cadastro de Cliente</h1>
      </div>

      <form onSubmit={handleClientSubmit} className="space-y-4">
        <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Nome Completo</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Ex: João Silva"
              value={clientForm.name}
              onChange={e => setClientForm({...clientForm, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">WhatsApp</label>
            <input 
              required
              type="tel" 
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="(11) 99999-9999"
              value={clientForm.whatsapp}
              onChange={e => setClientForm({...clientForm, whatsapp: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Bairro</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Ex: Jardim Europa"
              value={clientForm.neighborhood}
              onChange={e => setClientForm({...clientForm, neighborhood: e.target.value})}
            />
          </div>
        </div>
        <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-900/50 active:scale-95 transition-all">
          Salvar Cliente
        </button>
      </form>
    </div>
  );

  const renderShopReg = () => (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => {
          setView('dashboard');
          setEditingShopId(null);
          setShopForm(EMPTY_SHOP_FORM);
        }} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-400">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-slate-50">{editingShopId ? 'Editar Loja' : 'Cadastro de Loja'}</h1>
      </div>

      <form onSubmit={handleShopSubmit} className="space-y-6">
        <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <Store size={18} className="text-indigo-400" /> Informações Básicas
          </h3>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Nome da Loja</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Ex: Mercadinho do Zé"
              value={shopForm.name}
              onChange={e => setShopForm({...shopForm, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Segmento</label>
            <select 
              required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all appearance-none"
              value={shopForm.segment}
              onChange={e => setShopForm({...shopForm, segment: e.target.value})}
            >
              <option value="" className="bg-slate-900">Selecione...</option>
              <option value="Alimentação" className="bg-slate-900">Alimentação</option>
              <option value="Vestuário" className="bg-slate-900">Vestuário</option>
              <option value="Serviços" className="bg-slate-900">Serviços</option>
              <option value="Beleza" className="bg-slate-900">Beleza/Saúde</option>
              <option value="Outros" className="bg-slate-900">Outros</option>
            </select>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-300">Descrição (IA Assistida)</label>
              <button 
                type="button" 
                onClick={generateAIdescription}
                disabled={isGeneratingDesc}
                className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-full font-bold flex items-center gap-1 hover:bg-indigo-500/30 transition-colors"
              >
                <Sparkles size={10} /> {isGeneratingDesc ? 'Gerando...' : 'Gerar com IA'}
              </button>
            </div>
            <textarea 
              rows={3}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              placeholder="Conte um pouco sobre a loja..."
              value={shopForm.description}
              onChange={e => setShopForm({...shopForm, description: e.target.value})}
            />
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <MapPin size={18} className="text-indigo-400" /> Localização e Contato
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Endereço Completo</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                placeholder="Rua, Número"
                value={shopForm.address}
                onChange={e => setShopForm({...shopForm, address: e.target.value})}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-1">Bairro</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                placeholder="Ex: Jardim Europa"
                value={shopForm.neighborhood}
                onChange={e => setShopForm({...shopForm, neighborhood: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">WhatsApp</label>
              <input 
                required
                type="tel" 
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                placeholder="(11) 99999-9999"
                value={shopForm.contact}
                onChange={e => setShopForm({...shopForm, contact: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Instagram</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                placeholder="@usuario"
                value={shopForm.instagram}
                onChange={e => setShopForm({...shopForm, instagram: e.target.value})}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <Camera size={18} className="text-indigo-400" /> Fotos do Estabelecimento
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {shopForm.photos?.map((src, i) => (
              <div key={i} className="relative group/img">
                <img src={src} className="w-full h-20 object-cover rounded-xl border border-slate-700" />
                <button 
                  type="button"
                  onClick={() => setShopForm(prev => ({ ...prev, photos: prev.photos?.filter((_, idx) => idx !== i) }))}
                  className="absolute -top-1 -right-1 p-1 bg-rose-600 rounded-full text-white shadow-sm opacity-0 group-hover/img:opacity-100 transition-opacity"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
            <label className="w-full h-20 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-800/80 transition-colors">
              <PlusCircle size={20} />
              <input type="file" className="hidden" accept="image/*" multiple onChange={e => handleFileUpload(e, 'photos')} />
            </label>
          </div>
          
          <h3 className="font-bold text-slate-100 pt-4 flex items-center gap-2">
            <ShoppingBag size={18} className="text-indigo-400" /> Fotos de Produtos
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {shopForm.productPhotos?.map((src, i) => (
              <div key={i} className="relative group/img">
                <img src={src} className="w-full h-20 object-cover rounded-xl border border-slate-700" />
                <button 
                  type="button"
                  onClick={() => setShopForm(prev => ({ ...prev, productPhotos: prev.productPhotos?.filter((_, idx) => idx !== i) }))}
                  className="absolute -top-1 -right-1 p-1 bg-rose-600 rounded-full text-white shadow-sm opacity-0 group-hover/img:opacity-100 transition-opacity"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
            <label className="w-full h-20 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-800/80 transition-colors">
              <PlusCircle size={20} />
              <input type="file" className="hidden" accept="image/*" multiple onChange={e => handleFileUpload(e, 'productPhotos')} />
            </label>
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <Clock size={18} className="text-indigo-400" /> Horário de Funcionamento
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Segunda a Sexta</label>
              <input 
                type="text" 
                className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                value={shopForm.hours?.monday}
                onChange={e => setShopForm({
                  ...shopForm, 
                  hours: {
                    ...shopForm.hours!, 
                    monday: e.target.value, tuesday: e.target.value, wednesday: e.target.value, thursday: e.target.value, friday: e.target.value
                  }
                })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Sábado</label>
              <input 
                type="text" 
                className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                value={shopForm.hours?.saturday}
                onChange={e => setShopForm({...shopForm, hours: {...shopForm.hours!, saturday: e.target.value}})}
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-500 uppercase">Domingo</label>
              <input 
                type="text" 
                className="w-full mt-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                value={shopForm.hours?.sunday}
                onChange={e => setShopForm({...shopForm, hours: {...shopForm.hours!, sunday: e.target.value}})}
              />
            </div>
          </div>
        </div>

        <button type="submit" className={`w-full py-4 text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-all ${editingShopId ? 'bg-indigo-600 shadow-indigo-900/50' : 'bg-emerald-600 shadow-emerald-900/50'}`}>
          {editingShopId ? 'Salvar Alterações' : 'Cadastrar Comércio'}
        </button>
      </form>
    </div>
  );

  const renderShopList = () => {
    const filteredShops = shops.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           s.segment.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesNeighborhood = selectedNeighborhood === 'Todos' || s.neighborhood === selectedNeighborhood;
      return matchesSearch && matchesNeighborhood;
    });

    return (
      <div className="space-y-6 pb-24">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => setView('dashboard')} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-400">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-slate-50">Navegar Lojas</h1>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por nome ou segmento..."
              className="w-full pl-12 pr-4 py-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest px-1">
              <Filter size={12} /> Bairros
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-1 px-1">
              {neighborhoods.map(nb => (
                <button
                  key={nb}
                  onClick={() => setSelectedNeighborhood(nb)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all border ${selectedNeighborhood === nb 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/20' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                >
                  {nb}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredShops.map((shop, index) => (
            <div 
              key={shop.id} 
              className="bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-800 flex gap-4 transition-all relative group overflow-hidden animate-card-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <img 
                src={shop.photos[0] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400'} 
                alt={shop.name} 
                className="w-24 h-24 rounded-xl object-cover border border-slate-700 opacity-90"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-slate-100 truncate">{shop.name}</h3>
                  <span className="shrink-0 text-[10px] bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold">{shop.segment}</span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{shop.description}</p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                  <div className="flex items-center text-[10px] text-indigo-400 font-medium">
                    <MapPin size={10} className="mr-1" /> {shop.neighborhood}
                  </div>
                  <div className="flex items-center text-[10px] text-slate-500 font-medium">
                    <Phone size={10} className="mr-1" /> {shop.contact}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {isAdmin ? (
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={(e) => startEditingShop(shop, e)}
                      className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg hover:bg-indigo-600 hover:text-white transition-all"
                    >
                      <Pencil size={16} />
                    </button>
                    <button 
                      onClick={(e) => handleDeleteShop(shop.id, e)}
                      className="p-2 bg-rose-600/20 text-rose-400 rounded-lg hover:bg-rose-600 hover:text-white transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center text-slate-700">
                    <ChevronRight size={20} />
                  </div>
                )}
              </div>
            </div>
          ))}
          {filteredShops.length === 0 && (
            <div className="text-center py-20 text-slate-600">
              <Store size={48} className="mx-auto mb-4 opacity-10" />
              <p>Nenhuma loja encontrada para este bairro ou busca.</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-950 p-4 md:p-6 pb-24 relative overflow-x-hidden">
      {view === 'dashboard' && renderDashboard()}
      {view === 'client-reg' && renderClientReg()}
      {view === 'shop-reg' && renderShopReg()}
      {view === 'shop-list' && renderShopList()}

      {/* Bottom Tab Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass-morphism rounded-3xl p-3 flex justify-around shadow-2xl z-50">
        <button 
          onClick={() => setView('dashboard')}
          className={`p-3 rounded-2xl transition-all ${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-500 hover:text-slate-400'}`}
        >
          <LayoutDashboard size={24} />
        </button>
        <button 
          onClick={() => setView('shop-list')}
          className={`p-3 rounded-2xl transition-all ${view === 'shop-list' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-500 hover:text-slate-400'}`}
        >
          <Search size={24} />
        </button>
        <button 
          onClick={() => setView('client-reg')}
          className={`p-3 rounded-2xl transition-all ${view === 'client-reg' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-500 hover:text-slate-400'}`}
        >
          <Users size={24} />
        </button>
        <button 
          onClick={() => {
            setEditingShopId(null);
            setShopForm(EMPTY_SHOP_FORM);
            setView('shop-reg');
          }}
          className={`p-3 rounded-2xl transition-all ${view === 'shop-reg' || editingShopId ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-500 hover:text-slate-400'}`}
        >
          <PlusCircle size={24} />
        </button>
      </div>
    </div>
  );
}
