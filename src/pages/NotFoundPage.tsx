import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/Icons';

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-serif text-6xl text-hhfg-forest/25">404</p>
      <h1 className="mt-3 font-serif text-3xl text-hhfg-forest">That page is not on the programme</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-hhfg-forest/65">
        The link may be old, or the page may have moved. Start from the home page or send the troupe
        an invitation.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-outline">Back to home</Link>
        <Link to="/invite" className="btn-primary">Invite Us to Perform <ArrowRight width={16} height={16} /></Link>
      </div>
    </div>
  );
}
