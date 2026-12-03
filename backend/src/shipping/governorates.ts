/** The 27 Egyptian governorates with default shipping prices (EGP). Edit freely via admin endpoints. */
export const DEFAULT_SHIPPING: Record<string, number> = {
  Cairo: 60, Giza: 60, Alexandria: 70, Qalyubia: 65,
  Dakahlia: 80, Sharqia: 80, Gharbia: 80, Monufia: 80, Beheira: 80, Kafr_El_Sheikh: 85,
  Damietta: 85, Port_Said: 85, Ismailia: 85, Suez: 85, Faiyum: 85, Beni_Suef: 90,
  Minya: 95, Asyut: 100, Sohag: 105, Qena: 110, Luxor: 115, Aswan: 120,
  Red_Sea: 130, New_Valley: 140, Matrouh: 130, North_Sinai: 140, South_Sinai: 140,
};
export const governorateName = (k: string) => k.replace(/_/g, ' ');
