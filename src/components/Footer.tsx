import Link from "next/link";
import Script from "next/script";
import { categoryGroups } from "@/lib/data";
import { FooterContactInfo } from "@/components/LiveSite";

export default function Footer() {
  return (
    <footer className="mt-20 bg-espresso text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-caramel text-xl">
              ☕
            </span>
            <span className="text-lg font-extrabold">Benso Coffee</span>
          </div>
          <p className="text-sm leading-7 text-cream/70">
            Benso Coffee فروشگاه تخصصی قهوه کپسولی است؛ از دستگاه‌های قهوه‌ساز
            کپسولی و کپسول‌های اصل تا اکسسوری‌های حرفه‌ای قهوه، همه چیز برای یک
            فنجان عالی در خانه و محل کار شما.
          </p>
        </div>

        <nav>
          <h3 className="mb-4 font-bold text-caramel">دسته‌بندی‌ها</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            {categoryGroups.map((g) =>
              g.items.slice(0, 2).map((c) => (
                <li key={c.slug}>
                  <Link href={`/products?cat=${c.slug}`} className="transition hover:text-white">
                    {c.title}
                  </Link>
                </li>
              )),
            )}
          </ul>
        </nav>

        <nav>
          <h3 className="mb-4 font-bold text-caramel">خدمات مشتریان</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            <li>۷ روز ضمانت بازگشت کالا</li>
            <li>گارانتی معتبر دستگاه‌ها</li>
            <li>تحویل اکسپرس در مشهد</li>
            <li>ارسال سریع به سراسر ایران</li>
            <li><Link href="/terms" className="transition hover:text-white">قوانین و رویه عودت وجه</Link></li>
            <li><Link href="/contact" className="transition hover:text-white">مشاوره و پشتیبانی</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 font-bold text-caramel">ارتباط با ما</h3>
          <FooterContactInfo />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div
              dangerouslySetInnerHTML={{
                __html: `<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=7559116&Code=xB6VMOuKz9pvkloY2J87TQplz5gULMGG'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=7559116&Code=xB6VMOuKz9pvkloY2J87TQplz5gULMGG' alt='نماد تجارت الکترونیکی بنسو' style='cursor:pointer' code='xB6VMOuKz9pvkloY2J87TQplz5gULMGG'></a>`,
              }}
            />
            <div id="zibal" className="inline-block">
              <a href="https://gateway.zibal.ir/trustMe/bensocoffee.com" target="_blank" rel="noopener">
                <img
                  style={{ maxWidth: "110px", height: "auto" }}
                  src="https://zibal.ir/trust/assets/2.png"
                  alt="درگاه پرداخت اینترنتی زیبال"
                />
              </a>
              <Script src="https://zibal.ir/trust/scripts/zibal-trust-v4.js?theme=dark" strategy="lazyOnload" type="text/javascript" />
            </div>
            <div id="zarinpal" className="inline-block">
              <a href="https://www.zarinpal.com/trustPage/bensocoffee.com" target="_blank" rel="noopener">
                <img
                  style={{ maxWidth: "110px", height: "auto" }}
                  src="https://cdn.zarinpal.com/badges/trustLogo/1.svg"
                  alt="درگاه پرداخت اینترنتی زرین‌پال"
                />
              </a>
              <Script src="https://www.zarinpal.com/webservice/TrustCode" strategy="lazyOnload" type="text/javascript" />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-cream/70 space-y-1.5">
        <p>
          کلیه تراکنش‌های مالی این وب‌سایت از طریق درگاه‌های پرداخت امن شاپرک (زرین‌پال و زیبال) انجام می‌شود.
          در صورت بروز تراکنش ناموفق، وجه پرداختی حداکثر ظرف ۷۲ ساعت کاری توسط شبکه بانکی شاپرک عودت می‌گردد.
        </p>
        <p>© ۱۴۰۵ Benso Coffee — تمامی حقوق برای بازرگانی بنسو کافی محفوظ است.</p>
        <Link href="/admin" className="mt-1 inline-block transition text-cream/40 hover:text-cream">
          ورود مدیریت
        </Link>
      </div>
    </footer>
  );
}
