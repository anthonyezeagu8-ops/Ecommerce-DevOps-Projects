import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { cmsApi } from '../api/cmsApi';
import PageLoader from '../components/PageLoader';
import ErrorNotice from '../components/ErrorNotice';

export default function CmsPage() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['page', slug],
    queryFn: () => cmsApi.getPage(slug).then((r) => r.data),
  });

  if (isLoading) return <PageLoader />;
  if (isError || !data) return <div className="mx-auto max-w-2xl px-4 py-16"><ErrorNotice message="Page not found." /></div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <Helmet><title>{data.title} — Marketside</title></Helmet>
      <h1 className="mb-6 font-display text-3xl text-ink-900">{data.title}</h1>
      <div className="prose prose-sm max-w-none text-ink-700" dangerouslySetInnerHTML={{ __html: data.content }} />
    </div>
  );
}
