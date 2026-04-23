export const GUJARAT_DISTRICTS = [
  'Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch',
  'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dang', 'Devbhoomi Dwarka',
  'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch',
  'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Panchmahal',
  'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar',
  'Tapi', 'Vadodara', 'Valsad',
];

export const DISTRICT_TALUKAS = {
  Ahmedabad: ['Ahmedabad City', 'Daskroi', 'Dholka', 'Mandal', 'Sanand', 'Viramgam', 'Bavla', 'Detroj-Rampura'],
  Gandhinagar: ['Gandhinagar City', 'Kalol', 'Mansa', 'Dehgam'],
  Surat: ['Surat City', 'Chorasi', 'Kamrej', 'Palsana', 'Olpad', 'Mandvi', 'Umarpada', 'Bardoli', 'Mahuva', 'Mangrol'],
  Vadodara: ['Vadodara City', 'Karjan', 'Dabhoi', 'Sinor', 'Waghodia', 'Padra', 'Savli', 'Desar'],
  Rajkot: ['Rajkot City', 'Gondal', 'Jasdan', 'Jetpur', 'Upleta', 'Vinchhiya', 'Kotda Sangani'],
  Mehsana: ['Mehsana', 'Becharaji', 'Kadi', 'Unjha', 'Visnagar', 'Satlasana', 'Vijapur'],
  Bharuch: ['Bharuch', 'Ankleshwar', 'Amod', 'Jambusar', 'Vagra', 'Jhagadia'],
  Junagadh: ['Junagadh', 'Keshod', 'Mangrol', 'Veraval', 'Visavadar', 'Bhesan', 'Mendarda'],
  Bhavnagar: ['Bhavnagar', 'Gariadhar', 'Talaja', 'Mahuva', 'Palitana', 'Umrala', 'Sihor'],
  Jamnagar: ['Jamnagar', 'Dhrol', 'Jodiya', 'Jodia', 'Kalyanpur', 'Lalpur', 'Okhamandal'],
  Kutch: ['Bhuj', 'Anjar', 'Gandhidham', 'Mandvi', 'Mundra', 'Nakhatrana', 'Rapar', 'Lakhpat'],
  Patan: ['Patan', 'Chanasma', 'Harij', 'Radhanpur', 'Sami', 'Sidhpur'],
  Banaskantha: ['Palanpur', 'Danta', 'Deesa', 'Dhanera', 'Kankrej', 'Tharad', 'Vav'],
  Sabarkantha: ['Himmatnagar', 'Idar', 'Modasa', 'Prantij', 'Vijaynagar', 'Malpur'],
  Anand: ['Anand', 'Anklav', 'Borsad', 'Khambhat', 'Petlad', 'Sojitra', 'Tarapur', 'Umreth'],
  Kheda: ['Nadiad', 'Kapadwanj', 'Mahudha', 'Matar', 'Mehmedabad', 'Thasra'],
  Panchmahal: ['Godhra', 'Halol', 'Jambughoda', 'Kalol', 'Morva Hadaf', 'Shehera'],
  Dahod: ['Dahod', 'Devgadh Baria', 'Dhanpur', 'Fatepura', 'Garbada', 'Jhalod', 'Limkheda'],
  Narmada: ['Rajpipla', 'Dediyapasan', 'Garudeshwar', 'Nandod', 'Sagbara', 'Tilakwada'],
  Navsari: ['Navsari', 'Chikhli', 'Gandevi', 'Jalalpore', 'Vansda'],
  Valsad: ['Valsad', 'Dharampur', 'Kaprada', 'Pardi', 'Umbergaon'],
  Tapi: ['Vyara', 'Dolvan', 'Nizar', 'Songadh', 'Uchchhal', 'Valod'],
  'Chhota Udaipur': ['Chhota Udaipur', 'Bodeli', 'Jetpur Pavi', 'Kawant', 'Naswadi', 'Sankheda'],
  Dang: ['Ahwa', 'Subir', 'Waghai'],
  Amreli: ['Amreli', 'Bagasara', 'Dhari', 'Jafrabad', 'Khambha', 'Kunkavav', 'Lathi', 'Lilia'],
  'Gir Somnath': ['Veraval', 'Kodinar', 'Sutrapada', 'Talala', 'Una'],
  Porbandar: ['Porbandar', 'Kutiyana', 'Ranavav'],
  'Devbhoomi Dwarka': ['Dwarka', 'Bhanvad', 'Kalyanpur'],
  Morbi: ['Morbi', 'Halvad', 'Maliya Miyana', 'Tankara', 'Wankaner'],
  Botad: ['Botad', 'Barwala', 'Gadhada', 'Ranpur'],
  Aravalli: ['Modasa', 'Bayad', 'Bhiloda', 'Dhansura', 'Meghraj', 'Malpur'],
  Mahisagar: ['Lunawada', 'Balasinor', 'Kadana', 'Khanpur', 'Santrampur', 'Virpur'],
  Surendranagar: ['Surendranagar', 'Chotila', 'Dhrangadhra', 'Lakhtar', 'Limbdi', 'Muli', 'Sayla', 'Thangadh', 'Wadhwan'],
};

export const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', color: '#E1306C', icon: '📸' },
  { value: 'facebook', label: 'Facebook', color: '#1877F2', icon: '👥' },
  { value: 'whatsapp', label: 'WhatsApp', color: '#25D366', icon: '💬' },
];

export const STATUS_COLORS = {
  pending: { bg: '#FFF8E1', text: '#F59E0B', label: 'Pending' },
  approved: { bg: '#F0FDF4', text: '#22C55E', label: 'Approved' },
  rejected: { bg: '#FFF1F2', text: '#EF4444', label: 'Rejected' },
};

export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
