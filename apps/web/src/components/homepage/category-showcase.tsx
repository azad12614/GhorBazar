import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";

export function CategoryShowcase() {
  const { data: categories, isLoading } = useQuery(
    orpc.homepage.getCategories.queryOptions({ input: { limit: 8 } }),
  );

  return (
    <section className="py-8 md:py-12 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-background">
      <div className="container max-w-[1400px] mx-auto px-4 lg:px-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Shop by Category
          </h2>
          <p className="text-muted-foreground">
            Find quality construction materials for your project
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="p-4 md:p-5 rounded-xl bg-muted animate-pulse h-32"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4 md:gap-6">
            {categories?.map((category) => (
              <a
                key={category.id}
                href={`/products?categoryId=${category.id}`}
                className="group flex flex-col items-center gap-3 p-4 md:p-5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-[#1e5a96] dark:hover:border-[#1eb3e0] hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-[#1e5a96]/10 to-[#1eb3e0]/10 dark:from-[#1eb3e0]/20 dark:to-[#1e5a96]/20 flex items-center justify-center text-4xl md:text-5xl group-hover:scale-110 transition-transform duration-300">
                  {category.icon}
                </div>
                <div className="text-center">
                  <h3 className="text-sm md:text-base font-semibold text-foreground group-hover:text-[#1e5a96] dark:group-hover:text-[#1eb3e0] transition-colors line-clamp-2">
                    {category.name}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// Optionally show a horizontal category scroll for mobile
export function CategoryScroll() {
  const { data: categories, isLoading } = useQuery(
    orpc.homepage.getCategories.queryOptions({ input: { limit: 8 } }),
  );

  if (isLoading) {
    return (
      <section className="py-4 border-b bg-muted/30 overflow-hidden">
        <div className="container">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-2">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="min-w-20 h-20 bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-4 border-b bg-muted/30 overflow-hidden">
      <div className="container">
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-2">
          {categories?.map((category) => (
            <a
              key={category.id}
              href={`/products?categoryId=${category.id}`}
              className="flex flex-col items-center gap-2 min-w-20 p-3 rounded-lg bg-card hover:bg-primary/5 transition-colors group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">
                {category.icon}
              </span>
              <span className="text-xs font-medium text-center line-clamp-1">
                {category.name}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
