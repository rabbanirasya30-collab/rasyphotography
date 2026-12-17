import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">404</p>
      <h1 className="display t-h1 mt-4">
        Out of <em className="italic">frame</em>
      </h1>
      <p className="t-sub mt-6 max-w-md">Halaman yang Anda cari tidak ditemukan.</p>
      <Link to="/" className="btn btn-dark mt-10">Back home</Link>
    </div>
  );
}
