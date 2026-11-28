import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { TEMPLATES, getDefaultDesign, getTemplateBySlug } from "@/lib/templates";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { Badge } from "@/components/ui";
import { CATEGORY_LABELS } from "@/lib/constants";
import { SITE_URL } from "@/lib/constants";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) return { title: "Không tìm thấy mẫu thiệp" };
  return {
    title: `Mẫu thiệp cưới ${template.name} | Wedly`,
    description: template.description,
    alternates: { canonical: `/mau-thiep-cuoi/${template.slug}` },
    openGraph: {
      title: `Mẫu thiệp cưới ${template.name} | Wedly`,
      description: template.description,
      url: `${SITE_URL}/mau-thiep-cuoi/${template.slug}`,
    },
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) notFound();

  const others = TEMPLATES.filter((t) => t.slug !== template.slug && t.category === template.category).slice(0, 3);
  const related = others.length > 0 ? others : TEMPLATES.filter((t) => t.slug !== template.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/mau-thiep-cuoi" className="inline-flex items-center gap-1 text-sm font-medium text-[#8A6D2B] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại thư viện mẫu
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-md">
          <InvitationCard
            template={template}
            content={template.defaultContent}
            design={getDefaultDesign(template)}
          />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{CATEGORY_LABELS[template.category]}</Badge>
            {template.popular && <Badge className="bg-[#D6BD91] text-[#40362F]">Nổi bật</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold text-[#40362F] sm:text-4xl">
            {template.name}
          </h1>
          <p className="mt-3 leading-relaxed text-[#6B5B4E]">{template.description}</p>

          <ul className="mt-6 space-y-2 text-sm text-[#40362F]">
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7A8F7D]" aria-hidden /> Xem trước trực tiếp khi chỉnh sửa</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7A8F7D]" aria-hidden /> Tải ảnh cưới của hai bạn lên thiệp</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7A8F7D]" aria-hidden /> Xuất PNG chất lượng cao để in hoặc chia sẻ</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7A8F7D]" aria-hidden /> Chia sẻ bằng link riêng và mã QR, không cần đăng nhập</li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/tao-thiep-cuoi?template=${template.slug}`}
              className="rounded-full bg-[#40362F] px-6 py-3 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
            >
              Dùng mẫu này
            </Link>
            <Link
              href="/mau-thiep-cuoi"
              className="rounded-full border border-[#D6BD91] bg-white px-6 py-3 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
            >
              Xem mẫu khác
            </Link>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-[#EDE4D3] bg-white p-4">
              <dt className="text-[#8A7B6C]">Phong cách</dt>
              <dd className="mt-1 font-medium text-[#40362F]">{CATEGORY_LABELS[template.category]}</dd>
            </div>
            <div className="rounded-xl border border-[#EDE4D3] bg-white p-4">
              <dt className="text-[#8A7B6C]">Bố cục</dt>
              <dd className="mt-1 font-medium capitalize text-[#40362F]">{template.layout}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="mau-lien-quan">
        <h2 id="mau-lien-quan" className="font-display text-2xl font-bold text-[#40362F]">
          Mẫu cùng phong cách
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((t) => (
            <Link
              key={t.id}
              href={`/mau-thiep-cuoi/${t.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#EDE4D3] bg-white p-3 shadow-sm hover:shadow-md"
            >
              <InvitationCard
                template={t}
                content={t.defaultContent}
                design={getDefaultDesign(t)}
                className="pointer-events-none rounded-xl shadow-none"
              />
              <p className="px-1 pb-1 pt-3 font-display text-lg font-bold text-[#40362F] group-hover:text-[#8A6D2B]">
                {t.name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
