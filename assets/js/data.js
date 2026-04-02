// ============ DATA.JS - Données et API ============

window.Flagle = window.Flagle || {};
window.Flagle.API_URL = "https://restcountries.com/v3.1/all?fields=name,flags,translations";
window.Flagle.countries = [];

window.Flagle.frenchTranslations = {
    "Åland Islands": "Iles Aland",
    "Aland Islands": "Iles Aland",
    "Ahvenanmaa": "Iles Aland"
};

window.Flagle.easyCountries = ["Afghanistan", "Algeria", "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Croatia", "Cuba", "Czechia", "Denmark", "Egypt", "Finland", "France", "Germany", "Greece", "Hungary", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Japan", "Mexico", "Morocco", "Netherlands", "New Zealand", "Nigeria", "North Korea", "Norway", "Pakistan", "Peru", "Philippines", "Poland", "Portugal", "Romania", "Russia", "Saudi Arabia", "South Africa", "South Korea", "Spain", "Sweden", "Switzerland", "Thailand", "Turkey", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Vietnam"];

window.Flagle.mediumCountries = ["Albania", "Angola", "Armenia", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Belarus", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Bulgaria", "Burkina Faso", "Cambodia", "Cameroon", "Cape Verde", "Central African Republic", "Chad", "Costa Rica", "Cyprus", "Dominican Republic", "DR Congo", "Ecuador", "El Salvador", "Eritrea", "Estonia", "Ethiopia", "Fiji", "Gabon", "Gambia", "Georgia", "Ghana", "Grenada", "Guatemala", "Guinea", "Guyana", "Haiti", "Honduras", "Iceland", "Ivory Coast", "Jamaica", "Jordan", "Kazakhstan", "Kenya", "Kosovo", "Kuwait", "Laos", "Latvia", "Lebanon", "Liberia", "Libya", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Mauritania", "Mauritius", "Moldova", "Mongolia", "Montenegro", "Myanmar", "Namibia", "Nepal", "Nicaragua", "Niger", "North Macedonia", "Oman", "Panama", "Papua New Guinea", "Paraguay", "Qatar", "Republic of the Congo", "Rwanda", "Senegal", "Serbia", "Singapore", "Slovakia", "Slovenia", "Somalia", "Sri Lanka", "Sudan", "Suriname", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Togo", "Trinidad and Tobago", "Tunisia", "Uganda", "Uruguay", "Uzbekistan", "Venezuela", "Yemen", "Zambia", "Zimbabwe"];

window.Flagle.hardCountries = ["Åland Islands", "American Samoa", "Andorra", "Anguilla", "Antarctica", "Antigua and Barbuda", "Aruba", "Barbados", "Bermuda", "Bouvet Island", "British Indian Ocean Territory", "British Virgin Islands", "Brunei", "Burundi", "Caribbean Netherlands", "Cayman Islands", "Christmas Island", "Cocos (Keeling) Islands", "Comoros", "Cook Islands", "Curaçao", "Djibouti", "Dominica", "Equatorial Guinea", "Eswatini", "Falkland Islands", "Faroe Islands", "French Guiana", "French Polynesia", "French Southern and Antarctic Lands", "Gibraltar", "Greenland", "Guadeloupe", "Guam", "Guernsey", "Guinea-Bissau", "Heard Island and McDonald Islands", "Hong Kong", "Isle of Man", "Jersey", "Kiribati", "Lesotho", "Liechtenstein", "Macau", "Marshall Islands", "Martinique", "Mayotte", "Micronesia", "Monaco", "Montserrat", "Nauru", "New Caledonia", "Niue", "Norfolk Island", "Northern Mariana Islands", "Palau", "Palestine", "Pitcairn Islands", "Puerto Rico", "Réunion", "Saint Barthélemy", "Saint Helena, Ascension and Tristan da Cunha", "Saint Kitts and Nevis", "Saint Lucia", "Saint Martin", "Saint Pierre and Miquelon", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "São Tomé and Príncipe", "Seychelles", "Sierra Leone", "Sint Maarten", "Solomon Islands", "South Georgia", "South Sudan", "Svalbard and Jan Mayen", "Timor-Leste", "Tokelau", "Tonga", "Turkmenistan", "Turks and Caicos Islands", "Tuvalu", "United States Minor Outlying Islands", "United States Virgin Islands", "Vanuatu", "Vatican City", "Wallis and Futuna", "Western Sahara"];

window.Flagle.loadCountries = function() {
    return fetch(window.Flagle.API_URL)
        .then(response => response.json())
        .then(data => {
            window.Flagle.countries = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
            return window.Flagle.countries;
        })
        .catch(error => console.error("Erreur lors du chargement :", error));
};
