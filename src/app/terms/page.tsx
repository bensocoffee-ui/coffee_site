import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "قوانین، مقررات و رویه عودت وجه | بنسو کافی",
  description: "شرایط و قوانین استفاده از خدمات و درگاه پرداخت الکترونیک بنسو کافی و رویه‌های بازگشت کالا و استرداد وجه",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-3xl border border-latte bg-white p-6 sm:p-10 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso">
          قوانین، مقررات و رویه بازگشت وجه
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-taiga">
          آخرین به‌روزرسانی: مهر ۱۴۰۵ — مطابق با الزامات شبکه پرداخت الکترونیک کشور (شاپرک) و قانون تجارت الکترونیک
        </p>

        <div className="mt-8 space-y-8 text-sm sm:text-base leading-8 text-espresso/90">
          <section>
            <h2 className="text-lg font-bold text-caramel-dark mb-2">۱. الزامات پرداخت الکترونیک و تراکنش‌های بانکی</h2>
            <p>
              کلیه پرداخت‌های اینترنتی در وب‌سایت بنسو کافی از طریق درگاه پرداخت امن پرداخت‌یاری شاپرک (زرین‌پال) و با استفاده از پروتکل‌های رمزنگاری‌شده انجام می‌پذیرد. بنسو کافی هیچ‌گونه اطلاعات حساس کارت بانکی خریداران (نظیر شماره کارت، رمز دوم یا CVV2) را ذخیره یا پردازش نمی‌نماید و فرآیند پرداخت به‌طور کامل در بستر شاپرک انجام می‌شود.
            </p>
          </section>

          <section className="rounded-2xl bg-cream/70 p-5 border border-sand/50">
            <h2 className="text-lg font-bold text-espresso mb-2">۲. رویه رسیدگی به تراکنش‌های ناموفق و بازگشت وجه</h2>
            <p>
              در صورتی که در هنگام پرداخت، ارتباط شما با درگاه بانکی قطع شده یا وجه از حسابتان کسر گردد اما پیام تراکنش ناموفق نمایش داده شود:
            </p>
            <ul className="mt-3 list-disc pr-6 space-y-1.5 text-taiga">
              <li>مبلغ کسرشده در مغایرت بانکی قرار گرفته و <b>حداکثر ظرف ۷۲ ساعت کاری</b> به‌صورت خودکار توسط سیستم شاپرک به همان حسابی که کسر شده بازگردانده می‌شود.</li>
              <li>در صورت عدم برگشت وجه پس از ۷۲ ساعت، خریدار می‌تواند با شماره پشتیبانی ۰۹۳۰۷۰۲۱۶۰۸ تماس گرفته یا شماره پیگیری تراکنش را جهت بررسی مغایرت به بخش پشتیبانی بنسو کافی اعلام فرماید.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-caramel-dark mb-2">۳. رویه بازگشت کالا و انصراف از خرید (۷ روز ضمانت)</h2>
            <p>
              به استناد قانون تجارت الکترونیک، مشتریان محترم می‌توانند تا ۷ روز پس از دریافت سفارش نسبت به عودت کالا طبق شرایط زیر اقدام فرمایند:
            </p>
            <ul className="mt-3 list-disc pr-6 space-y-1.5 text-taiga">
              <li><b>کپسول‌های قهوه و مواد مصرفی:</b> به دلیل بهداشتی و حفظ تازگی محصول، بسته‌ها نباید باز شده باشند و پلمپ فابریک کارخانه دست‌نخورده باشد.</li>
              <li><b>دستگاه‌ها و اکسسوری‌ها:</b> دستگاه باید در جعبه اصلی، بدون هیچ‌گونه خط‌وخش، شکستگی یا استفاده از آن همراه با کلیه متعلقات تحویل گردد.</li>
              <li>پس از دریافت و تأیید سلامت کالا توسط کارشناسان انبار بنسو، وجه ظرف ۲۴ تا ۴۸ ساعت به شماره شبای خریدار مسترد خواهد شد.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-caramel-dark mb-2">۴. روش‌های ارسال و تحویل سفارش</h2>
            <p>
              سفارش‌های شهر مشهد از طریق پیک اختصاصی و امکان تحویل اکسپرس ارسال می‌شوند. سفارش‌های سایر نقاط کشور از طریق تیپاکس یا پست پیشتاز در بسته‌بندی ایمن ضدضربه ارسال شده و کد رهگیری مرسوله در پنل کاربری خریدار ثبت می‌گردد.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-caramel-dark mb-2">۵. حریم خصوصی و امنیت اطلاعات کاربران</h2>
            <p>
              اطلاعات ثبت‌شده توسط کاربران (نام، آدرس و شماره تماس) صرفاً جهت پردازش، ارسال سفارش و صدور فاکتور الکترونیک استفاده شده و نزد بنسو کافی کاملاً محفوظ خواهد ماند.
            </p>
          </section>

          <section className="border-t border-latte pt-6">
            <h2 className="text-lg font-bold text-espresso mb-2">۶. پشتیبانی و پاسخگویی به مشتریان</h2>
            <p>
              تیم پشتیبانی بنسو کافی همه‌روزه (شنبه تا پنجشنبه، ۹ الی ۲۱) آماده پاسخگویی به سوالات و پیگیری سفارش‌های شماست:
            </p>
            <div className="mt-3 text-sm text-taiga space-y-1">
              <p>📍 نشانی دفتر و شوروم: مشهد، بلوار سجاد، خیابان زنبق، بنسو کافی</p>
              <p>📱 تلفن همراه و واتساپ: ۰۹۳۰۷۰۲۱۶۰۸</p>
              <p>✉️ ایمیل پشتیبانی: benso.coffee@gmail.com</p>
            </div>
            <div className="mt-6">
              <Link href="/products" className="inline-block rounded-xl bg-espresso px-6 py-2.5 font-bold text-white transition hover:bg-mocha">
                بازگشت به فروشگاه
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
