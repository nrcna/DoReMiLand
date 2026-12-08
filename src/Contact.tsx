import {ArrowRight, AtSign, Camera, Globe, Mail, MessageCircle, Music2, Phone, Sparkles} from 'lucide-react'
import {Link, useParams} from 'react-router-dom'

const channels = {
  telefon: {label:'Telefon', value:'+994 00 000 00 00', icon:Phone, tone:'mint', message:'DoReMiLand-in telefon əlaqə kartı.'},
  email: {label:'E-poçt', value:'salam@doremiland.example', icon:Mail, tone:'lavender', message:'İlk dərs və musiqi alətləri barədə suallar üçün e-poçt kartı.'},
  instagram: {label:'Instagram', value:'@doremiland.demo', icon:Camera, tone:'coral', message:'Mimi ilə rəngli musiqi anları.'},
  facebook: {label:'Facebook', value:'DoReMiLand Demo', icon:Globe, tone:'lavender', message:'Valideynlər üçün musiqi məktəbi yenilikləri.'},
  tiktok: {label:'TikTok', value:'@doremiland.demo', icon:Music2, tone:'yellow', message:'Mimi bir notdan başlayıb öz ritmini tapdı!'},
  whatsapp: {label:'WhatsApp', value:'+994 00 000 00 01', icon:MessageCircle, tone:'mint', message:'İlk tanışlıq dərsi barədə söhbət kartı.'},
}

export function ContactLinks() {
  return <nav className="footer-contacts" aria-label="Əlaqə və sosial şəbəkələr">
    {Object.entries(channels).map(([key,{label,value,icon:Icon}]) => <Link key={key} to={'/elaqe/'+key}>
      <Icon size={18} aria-hidden="true"/><span><strong>{label}</strong><small>{value}</small></span>
    </Link>)}
  </nav>
}

export function ContactPage() {
  const {channel} = useParams()
  const contact = Object.entries(channels).find(([key]) => key === channel)?.[1]
  if (!contact) return <div className="shell page"><h1>Əlaqə səhifəsi tapılmadı</h1><Link className="button primary" to="/">Ana səhifəyə qayıt</Link></div>
  const Icon = contact.icon
  return <div className="shell page"><section className={'feature contact-showcase '+contact.tone} key={channel} data-channel={channel}>
    <div className="contact-animation" aria-hidden="true"><Sparkles size={23}/><Icon size={72}/><AtSign size={22}/></div>
    <div className="eyebrow">DOREMILAND · DEMO ƏLAQƏ</div><h1>{contact.label}</h1>
    <p>{contact.message}</p><p className="contact-value">{contact.value}</p>
    <p>Bu, nümunə əlaqə səhifəsidir.</p>
    <Link className="button primary" to="/">Ana səhifəyə qayıt <ArrowRight size={17}/></Link>
  </section></div>
}
