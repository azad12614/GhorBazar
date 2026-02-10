import { ArrowRight, Zap, TrendingUp, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { orpc } from "@/utils/orpc";
import { useQuery } from "@tanstack/react-query";

export function SideBanners() {
  const { data: topBannerArray } = useQuery(
    orpc.homepage.getBanners.queryOptions({ input: { position: "side_top" } }),
  );
  const { data: bottomBannerArray } = useQuery(
    orpc.homepage.getBanners.queryOptions({
      input: { position: "side_bottom" },
    }),
  );

  const topBannerData = topBannerArray?.[0];
  const bottomBannerData = bottomBannerArray?.[0];

  if (!topBannerData || !bottomBannerData) {
    return (
      <div className="flex flex-row lg:flex-col gap-3 md:gap-4 h-full">
        <div className="flex-1 h-[160px] lg:h-[180px] bg-muted rounded-2xl animate-pulse" />
        <div className="flex-1 h-[160px] lg:h-[180px] bg-muted rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex flex-row lg:flex-col gap-3 md:gap-4 h-full">
      {/* Flash Sale / Top Banner */}
      <a href={topBannerData.linkUrl || "/products"} className="flex-1">
        <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow h-full min-h-[160px] lg:min-h-[180px] rounded-2xl border-0">
          {topBannerData.imageUrl && (
            <img
              src={topBannerData.imageUrl}
              alt={topBannerData.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-accent/95 via-accent/80 to-transparent">
            <div className="h-full p-3 md:p-5 flex flex-col justify-between">
              {/* Badge */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-1.5 text-accent-foreground text-xs font-medium">
                  <Zap className="h-3 w-3 md:h-3.5 md:w-3.5" />
                  <span className="hidden sm:inline">Flash Sale</span>
                </div>
                <span className="px-1.5 md:px-2 py-0.5 bg-accent text-accent-foreground text-[10px] md:text-xs font-bold rounded">
                  HOT DEAL
                </span>
              </div>

              {/* Content */}
              <div className="space-y-1 md:space-y-2">
                <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-white line-clamp-2">
                  {topBannerData.title}
                </h3>
                <p className="text-xs md:text-sm text-white/90 line-clamp-1">
                  {topBannerData.subtitle}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white hover:bg-white hover:text-accent transition-colors gap-1 text-xs md:text-sm h-7 md:h-8 px-2 md:px-3"
                >
                  {topBannerData.linkText}
                  <ArrowRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </a>

      {/* Trending / Bottom Banner */}
      <a href={bottomBannerData.linkUrl || "/products"} className="flex-1">
        <Card className="relative overflow-hidden group hover:shadow-lg transition-shadow h-full min-h-[160px] lg:min-h-[180px] rounded-2xl border-0">
          {bottomBannerData.imageUrl && (
            <img
              src={bottomBannerData.imageUrl}
              alt={bottomBannerData.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/80 to-transparent">
            <div className="h-full p-3 md:p-5 flex flex-col justify-between">
              {/* Badge */}
              <div className="flex items-center gap-1.5 text-primary-foreground text-xs font-medium">
                <TrendingUp className="h-3 w-3 md:h-3.5 md:w-3.5" />
                <span className="hidden sm:inline">Trending Now</span>
              </div>

              {/* Content */}
              <div className="space-y-1 md:space-y-2">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-white line-clamp-2">
                  {bottomBannerData.title}
                </h3>
                <div className="flex items-center gap-1 text-xs md:text-sm text-white/90">
                  <Star className="h-3 w-3 md:h-3.5 md:w-3.5 fill-secondary text-secondary" />
                  <span className="line-clamp-1">
                    {bottomBannerData.subtitle}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white hover:bg-white hover:text-primary transition-colors gap-1 text-xs md:text-sm h-7 md:h-8 px-2 md:px-3"
                >
                  {bottomBannerData.linkText}
                  <ArrowRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </a>
    </div>
  );
}
