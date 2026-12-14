import {notFound} from 'next/navigation';

/** Unknown addresses get the localised 404 instead of the bare global one. */
export default function UnknownPage() {
  notFound();
}
