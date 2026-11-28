import type { DesignSettings, InvitationContent, Template } from "./types";

function content(
  groomName: string,
  brideName: string,
  groomParents: string,
  brideParents: string,
  date: string,
  time: string,
  ceremonyLocation: string,
  receptionLocation: string,
  address: string,
  notes: string,
): InvitationContent {
  return {
    groomName,
    brideName,
    groomParents,
    brideParents,
    date,
    time,
    ceremonyLocation,
    receptionLocation,
    address,
    notes,
    photoDataUrl: "",
  };
}

export const TEMPLATES: Template[] = [
  {
    id: "hong-trang-toi-gian",
    slug: "hong-trang-toi-gian",
    name: "Hồng Trắng Tối Giản",
    category: "Minimalist",
    description:
      "Tối giản, tinh tế với khoảng trắng rộng và đường viền mảnh — sang mà không cầu kỳ.",
    colors: {
      primary: "#40362F",
      secondary: "#8A7B6C",
      accent: "#D6BD91",
      background: "#FAF7F0",
      text: "#40362F",
    },
    layout: "minimal",
    decorations: ["frame"],
    defaultContent: content(
      "Minh Quân",
      "Thu Hà",
      "Ông Nguyễn Văn Hùng & Bà Trần Thị Lan",
      "Ông Phạm Quốc Bảo & Bà Lê Thị Mai",
      "2027-03-14",
      "10:00",
      "Nhà thờ Lớn Hà Nội",
      "Trung tâm tiệc cưới Trống Đồng",
      "40 Hàng Trống, Hoàn Kiếm, Hà Nội",
      "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.",
    ),
    popular: true,
  },
  {
    id: "hoa-hong-phai",
    slug: "hoa-hong-phai",
    name: "Hoa Hồng Phai",
    category: "Floral",
    description:
      "Họa tiết hoa hồng phai dịu dàng ở bốn góc, chữ serif cổ điển, lãng mạn và nữ tính.",
    colors: {
      primary: "#A65D57",
      secondary: "#C98A84",
      accent: "#D9A7A0",
      background: "#FDF6F3",
      text: "#4A322E",
    },
    layout: "floral",
    decorations: ["flourish", "leaves"],
    defaultContent: content(
      "Quốc Anh",
      "Thanh Thảo",
      "Ông Trần Văn Đức & Bà Nguyễn Thị Hoa",
      "Ông Lê Văn Sơn & Bà Phạm Thị Thu",
      "2027-04-24",
      "17:30",
      "Nhà hàng tiệc cưới White Palace",
      "White Palace — Sảnh Hoàng Gia",
      "194 Hoàng Văn Thụ, Phú Nhuận, TP. Hồ Chí Minh",
      "Tiệc cưới ngoài trời trong vườn hoa hồng, mong quý khách đến chung vui.",
    ),
    popular: true,
  },
  {
    id: "vang-kim-sang-trong",
    slug: "vang-kim-sang-trong",
    name: "Vàng Kim Sang Trọng",
    category: "Luxury",
    description:
      "Khung vàng kim, chữ monogram và nền ngà voi — đẳng cấp cho tiệc cưới sang trọng.",
    colors: {
      primary: "#8A6D2B",
      secondary: "#B8860B",
      accent: "#D6BD91",
      background: "#FBF6EC",
      text: "#3A2E1A",
    },
    layout: "luxury",
    decorations: ["frame", "monogram"],
    defaultContent: content(
      "Bảo Long",
      "Khánh Linh",
      "Ông Hoàng Văn Tâm & Bà Đỗ Thị Ngọc",
      "Ông Võ Minh Tuấn & Bà Nguyễn Thị Kim",
      "2027-05-08",
      "18:00",
      "Khách sạn InterContinental Saigon",
      "InterContinental Saigon — Grand Ballroom",
      "Góc Hai Bà Trưng & Lê Duẩn, Quận 1, TP. Hồ Chí Minh",
      "Trang phục: trang trọng. Rất mong được đón tiếp quý khách.",
    ),
    popular: true,
  },
  {
    id: "do-truyen-thong",
    slug: "do-truyen-thong",
    name: "Đỏ Truyền Thống",
    category: "Traditional Vietnamese",
    description:
      "Đỏ son và vàng kim với chữ Song Hỷ — đậm nét lễ cưới truyền thống Việt Nam.",
    colors: {
      primary: "#F5D67B",
      secondary: "#E8B84B",
      accent: "#F5D67B",
      background: "#7F1D1D",
      text: "#FDF3D8",
    },
    layout: "traditional",
    decorations: ["song-hy", "frame"],
    defaultContent: content(
      "Đức Huy",
      "Phương Anh",
      "Ông Bùi Văn Nam & Bà Hoàng Thị Sen",
      "Ông Đặng Quốc Việt & Bà Trần Thị Hồng",
      "2027-02-06",
      "09:00",
      "Tư gia nhà trai",
      "Nhà hàng tiệc cưới Sen Vàng",
      "12 Nguyễn Huệ, Huế, Thừa Thiên Huế",
      "Lễ ăn hỏi lúc 8 giờ sáng, lễ cưới lúc 9 giờ. Trân trọng kính mời.",
    ),
    popular: true,
  },
  {
    id: "xanh-sage-hien-dai",
    slug: "xanh-sage-hien-dai",
    name: "Xanh Sage Hiện Đại",
    category: "Modern",
    description:
      "Bố cục hiện đại, chữ sans mạnh mẽ, gam xanh sage mát mắt — trẻ trung và thanh lịch.",
    colors: {
      primary: "#4A5D4E",
      secondary: "#7A8F7D",
      accent: "#A8B5A0",
      background: "#F2F5F0",
      text: "#2E3A30",
    },
    layout: "modern",
    decorations: ["leaves"],
    defaultContent: content(
      "Tuấn Kiệt",
      "Minh Châu",
      "Ông Phạm Văn Lộc & Bà Nguyễn Thị Dung",
      "Ông Trần Minh Hoàng & Bà Lê Thị Tuyết",
      "2027-06-19",
      "16:00",
      "The Anam Resort Cam Ranh",
      "The Anam — Bãi biển riêng",
      "Cam Hải Đông, Cam Lâm, Khánh Hòa",
      "Lễ cưới bên bờ biển. Quý khách vui lòng đến trước 30 phút.",
    ),
    popular: false,
  },
  {
    id: "tim-lang-man",
    slug: "tim-lang-man",
    name: "Tím Lãng Mạn",
    category: "Romantic",
    description:
      "Sắc tím lavender mơ màng, trái tim nhỏ và chữ nghiêng mềm mại như một bản tình ca.",
    colors: {
      primary: "#6B5B95",
      secondary: "#9B8AC4",
      accent: "#C9BEE3",
      background: "#F7F4FB",
      text: "#3D3355",
    },
    layout: "arch",
    decorations: ["hearts", "arch"],
    defaultContent: content(
      "Hoàng Nam",
      "Diễm My",
      "Ông Nguyễn Văn Phúc & Bà Vũ Thị Hằng",
      "Ông Đinh Văn Chiến & Bà Mai Thị Loan",
      "2027-09-11",
      "17:00",
      "Nhà thờ Đức Bà Sài Gòn",
      "Trung tâm tiệc cưới Riverside Palace",
      "360D Bến Vân Đồn, Quận 4, TP. Hồ Chí Minh",
      "Cảm ơn quý khách đã luôn yêu thương và đồng hành cùng chúng tôi.",
    ),
    popular: false,
  },
  {
    id: "mau-nuoc-mong-mo",
    slug: "mau-nuoc-mong-mo",
    name: "Màu Nước Mộng Mơ",
    category: "Watercolor",
    description:
      "Vệt màu nước pastel loang nhẹ như tranh vẽ tay — nghệ thuật và bay bổng.",
    colors: {
      primary: "#5B7A8C",
      secondary: "#8FAFBF",
      accent: "#F2C9C4",
      background: "#FBF9F5",
      text: "#33424C",
    },
    layout: "watercolor",
    decorations: ["watercolor-wash", "flourish"],
    defaultContent: content(
      "Gia Bảo",
      "Ngọc Trâm",
      "Ông Lý Văn Thắng & Bà Cao Thị Bình",
      "Ông Huỳnh Văn Dũng & Bà Phan Thị Ánh",
      "2027-10-02",
      "15:30",
      "Vườn hoa Đà Lạt — Dalat Flower Gardens",
      "Ana Mandara Villas Dalat",
      "Đường Lê Lai, Phường 5, Đà Lạt, Lâm Đồng",
      "Lễ cưới giữa vườn hoa. Xin quý khách mang theo áo ấm buổi chiều Đà Lạt.",
    ),
    popular: true,
  },
  {
    id: "kem-nau-am-ap",
    slug: "kem-nau-am-ap",
    name: "Kem Nâu Ấm Áp",
    category: "Minimalist",
    description:
      "Gam kem — nâu ấm áp như tách cà phê sáng, đường nét gọn gàng, dễ đọc, dễ thương.",
    colors: {
      primary: "#6B4F3A",
      secondary: "#A98A6F",
      accent: "#D6BD91",
      background: "#F7F0E3",
      text: "#40362F",
    },
    layout: "classic",
    decorations: ["frame"],
    defaultContent: content(
      "Văn Tài",
      "Hồng Nhung",
      "Ông Trương Văn Hải & Bà Ngô Thị Lệ",
      "Ông Nguyễn Quốc Trung & Bà Bùi Thị Nga",
      "2027-01-23",
      "11:00",
      "Nhà thờ Hàm Long, Hà Nội",
      "Trung tâm tiệc cưới Almaz",
      "Vinhomes Riverside, Long Biên, Hà Nội",
      "Gia đình chúng tôi hân hoan đón chào quý khách.",
    ),
    popular: false,
  },
  {
    id: "hoa-lavender",
    slug: "hoa-lavender",
    name: "Hoa Lavender",
    category: "Floral",
    description:
      "Cánh đồng lavender tím nhạt ôm trọn khung thiệp — dịu dàng, thơm ngát và đầy chất thơ.",
    colors: {
      primary: "#7A6AA8",
      secondary: "#A89CC9",
      accent: "#C9BEE3",
      background: "#F6F3FA",
      text: "#453A5E",
    },
    layout: "floral",
    decorations: ["flourish", "leaves", "hearts"],
    defaultContent: content(
      "Công Vinh",
      "Lan Anh",
      "Ông Đỗ Văn Mạnh & Bà Trần Thị Xuân",
      "Ông Nguyễn Văn Toàn & Bà Phạm Thị Hạnh",
      "2027-08-14",
      "16:30",
      "Khu du lịch Lavender Farm, Đà Lạt",
      "Nhà hàng tiệc cưới Lavender Hall",
      "Đường Măng Lin, Phường 7, Đà Lạt, Lâm Đồng",
      "Mong quý khách cùng chúng tôi ngắm hoàng hôn trên đồi lavender.",
    ),
    popular: false,
  },
  {
    id: "den-trang-quy-phai",
    slug: "den-trang-quy-phai",
    name: "Đen Trắng Quý Phái",
    category: "Luxury",
    description:
      "Đen — trắng tương phản mạnh, chữ vàng kim điểm xuyết — hiện đại mà vẫn quý phái.",
    colors: {
      primary: "#D6BD91",
      secondary: "#B8A88A",
      accent: "#D6BD91",
      background: "#1F1B18",
      text: "#F5EFE6",
    },
    layout: "luxury",
    decorations: ["frame", "monogram"],
    defaultContent: content(
      "Minh Đức",
      "Thảo Nguyên",
      "Ông Lê Văn Cường & Bà Nguyễn Thị Thanh",
      "Ông Trần Văn Bình & Bà Hoàng Thị Yến",
      "2027-12-18",
      "19:00",
      "Khách sạn Sofitel Legend Metropole Hà Nội",
      "Metropole — Le Beaulieu Ballroom",
      "15 Ngô Quyền, Hoàn Kiếm, Hà Nội",
      "Dress code: Black Tie. Hân hạnh đón tiếp quý khách.",
    ),
    popular: true,
  },
  {
    id: "hong-phan-ngot-ngao",
    slug: "hong-phan-ngot-ngao",
    name: "Hồng Phấn Ngọt Ngào",
    category: "Romantic",
    description:
      "Hồng phấn ngọt ngào với khung vòm mềm mại — như một lời tỏ tình được viết ra.",
    colors: {
      primary: "#B4656A",
      secondary: "#D89A9E",
      accent: "#F2C9C4",
      background: "#FDF1F0",
      text: "#5C3436",
    },
    layout: "arch",
    decorations: ["hearts", "arch", "flourish"],
    defaultContent: content(
      "Anh Khoa",
      "Quỳnh Chi",
      "Ông Phạm Văn Quân & Bà Đặng Thị Thu",
      "Ông Ngô Văn Lâm & Bà Trịnh Thị Hà",
      "2027-07-10",
      "17:30",
      "Nhà thờ Tân Định, TP. Hồ Chí Minh",
      "Trung tâm tiệc cưới Capella Park View",
      "3 Đặng Văn Sâm, Phú Nhuận, TP. Hồ Chí Minh",
      "Tình yêu của chúng tôi bắt đầu từ một ly cà phê — và hôm nay, chúng tôi mời bạn chứng kiến cái kết đẹp nhất.",
    ),
    popular: false,
  },
  {
    id: "ao-dai-xua",
    slug: "ao-dai-xua",
    name: "Áo Dài Xưa",
    category: "Traditional Vietnamese",
    description:
      "Họa tiết gấm hoa, sắc đỏ — vàng truyền thống, chữ Song Hỷ trang trọng cho lễ cưới Việt.",
    colors: {
      primary: "#C9A227",
      secondary: "#D9B45B",
      accent: "#C9A227",
      background: "#8C1D18",
      text: "#FBEFD2",
    },
    layout: "traditional",
    decorations: ["song-hy", "frame", "flourish"],
    defaultContent: content(
      "Hữu Phước",
      "Kim Ngân",
      "Ông Trần Văn Nghĩa & Bà Lê Thị Đào",
      "Ông Nguyễn Văn Sang & Bà Võ Thị Cúc",
      "2027-11-20",
      "08:30",
      "Tư gia nhà gái — Cần Thơ",
      "Nhà hàng tiệc cưới Ninh Kiều Riverside",
      "2 Hai Bà Trưng, Ninh Kiều, Cần Thơ",
      "Lễ rước dâu lúc 9 giờ sáng, lễ cưới tại nhà hàng lúc 11 giờ trưa.",
    ),
    popular: false,
  },
];

export function getTemplateBySlug(slug: string): Template | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}

/** Default design settings derived from a template's own palette. */
export function getDefaultDesign(template: Template): DesignSettings {
  return {
    themeColor: template.colors.accent,
    background: template.colors.background,
    fontFamily: "serif",
    fontSize: "md",
    alignment: "center",
    decorations: [...template.decorations],
  };
}

export function getTemplatesByCategory(
  category: string,
): Template[] {
  if (!category || category === "all") return TEMPLATES;
  return TEMPLATES.filter((t) => t.category === category);
}

export function searchTemplates(query: string, category = "all"): Template[] {
  const q = query.trim().toLowerCase();
  return getTemplatesByCategory(category).filter((t) => {
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  });
}
