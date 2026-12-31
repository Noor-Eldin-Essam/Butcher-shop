import { Link } from 'react-router'
import { Message } from '../../components/Message.tsx'

export function NotFoundRoute() {
  return (
    <Message title="الصفحة دي مش موجودة" text="ممكن الرابط يكون غلط أو قديم.">
      <Link to="/">ارجع للرئيسية</Link>
    </Message>
  )
}
