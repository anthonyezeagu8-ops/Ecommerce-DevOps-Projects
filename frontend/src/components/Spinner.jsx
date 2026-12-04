import { ClipLoader } from 'react-spinners';

export default function Spinner({ size = 28, className = '' }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <ClipLoader size={size} color="#0f6b4c" />
    </div>
  );
}
