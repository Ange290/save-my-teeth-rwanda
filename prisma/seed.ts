import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── 1. USERS ────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Admin SaveMyTeeth',
      email: 'admin@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788000001',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    },
  });

  const clinicUser1 = await prisma.user.upsert({
    where: { email: 'kigali.dental@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Kigali Dental Clinic',
      email: 'kigali.dental@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788100001',
      role: 'CLINIC',
      accountStatus: 'ACTIVE',
    },
  });

  const clinicUser2 = await prisma.user.upsert({
    where: { email: 'muhima.smile@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Muhima Smile Center',
      email: 'muhima.smile@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788100002',
      role: 'CLINIC',
      accountStatus: 'ACTIVE',
    },
  });

  const clinicUser3 = await prisma.user.upsert({
    where: { email: 'butare.dental@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Butare Dental Care',
      email: 'butare.dental@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788100003',
      role: 'CLINIC',
      accountStatus: 'ACTIVE',
    },
  });

  const dentistUser1 = await prisma.user.upsert({
    where: { email: 'dr.mugisha@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Dr. Eric Mugisha',
      email: 'dr.mugisha@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788200001',
      role: 'DENTIST',
      accountStatus: 'ACTIVE',
    },
  });

  const dentistUser2 = await prisma.user.upsert({
    where: { email: 'dr.uwimana@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Dr. Alice Uwimana',
      email: 'dr.uwimana@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788200002',
      role: 'DENTIST',
      accountStatus: 'ACTIVE',
    },
  });

  const dentistUser3 = await prisma.user.upsert({
    where: { email: 'dr.habimana@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Dr. Jean Habimana',
      email: 'dr.habimana@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788200003',
      role: 'DENTIST',
      accountStatus: 'ACTIVE',
    },
  });

  const patient1 = await prisma.user.upsert({
    where: { email: 'patient.one@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Marie Mukamana',
      email: 'patient.one@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788300001',
      role: 'PATIENT',
      accountStatus: 'ACTIVE',
    },
  });

  const patient2 = await prisma.user.upsert({
    where: { email: 'patient.two@savemyteeth.rw' },
    update: {},
    create: {
      fullName: 'Patrick Nzabonimpa',
      email: 'patient.two@savemyteeth.rw',
      passwordHash,
      phoneNumber: '+250788300002',
      role: 'PATIENT',
      accountStatus: 'ACTIVE',
    },
  });

  console.log('✅ Users created');

  // ─── 2. CLINICS ───────────────────────────────────────────────────────────────
  const clinic1 = await prisma.clinic.upsert({
    where: { ownerId: clinicUser1.id },
    update: {},
    create: {
      name: 'Kigali Dental Clinic',
      description: 'A modern dental clinic in the heart of Kigali offering comprehensive tooth-preserving treatments.',
      address: 'KG 11 Ave, Kiyovu',
      district: 'Nyarugenge',
      sector: 'Kiyovu',
      phoneNumber: '+250788100001',
      email: 'info@kigalidental.rw',
      verificationStatus: 'VERIFIED',
      ownerId: clinicUser1.id,
    },
  });

  const clinic2 = await prisma.clinic.upsert({
    where: { ownerId: clinicUser2.id },
    update: {},
    create: {
      name: 'Muhima Smile Center',
      description: 'Specialized in restorative dentistry and oral health education for the Muhima community.',
      address: 'KN 3 Rd, Muhima',
      district: 'Nyarugenge',
      sector: 'Muhima',
      phoneNumber: '+250788100002',
      email: 'info@muhimasmile.rw',
      verificationStatus: 'VERIFIED',
      ownerId: clinicUser2.id,
    },
  });

  const clinic3 = await prisma.clinic.upsert({
    where: { ownerId: clinicUser3.id },
    update: {},
    create: {
      name: 'Butare Dental Care',
      description: 'Serving the Huye district with affordable dental care and tooth preservation services.',
      address: 'NR 102, Ngoma Sector',
      district: 'Huye',
      sector: 'Ngoma',
      phoneNumber: '+250788100003',
      email: 'info@butaredental.rw',
      verificationStatus: 'VERIFIED',
      ownerId: clinicUser3.id,
    },
  });

  console.log('✅ Clinics created');

  // ─── 3. DENTISTS ──────────────────────────────────────────────────────────────
  const dentist1 = await prisma.dentist.upsert({
    where: { userId: dentistUser1.id },
    update: {},
    create: {
      userId: dentistUser1.id,
      clinicId: clinic1.id,
      licenseNumber: 'RW-DENT-2018-001',
      specialization: 'General Dentistry & Restorative Care',
      professionalBiography:
        'Dr. Eric Mugisha graduated from the University of Rwanda School of Medicine and Pharmacy in 2018. He has over 6 years of experience in restorative dentistry with a focus on root canal treatment and dental crowns.',
      verificationStatus: 'VERIFIED',
    },
  });

  const dentist2 = await prisma.dentist.upsert({
    where: { userId: dentistUser2.id },
    update: {},
    create: {
      userId: dentistUser2.id,
      clinicId: clinic2.id,
      licenseNumber: 'RW-DENT-2019-002',
      specialization: 'Periodontics & Preventive Dentistry',
      professionalBiography:
        'Dr. Alice Uwimana is a periodontics specialist with a passion for preventive care and patient education. She completed her advanced training in Nairobi and has been practicing in Rwanda since 2019.',
      verificationStatus: 'VERIFIED',
    },
  });

  const dentist3 = await prisma.dentist.upsert({
    where: { userId: dentistUser3.id },
    update: {},
    create: {
      userId: dentistUser3.id,
      clinicId: clinic3.id,
      licenseNumber: 'RW-DENT-2020-003',
      specialization: 'Oral Surgery & Prosthodontics',
      professionalBiography:
        'Dr. Jean Habimana specializes in oral surgery and prosthodontics. Based in Huye district, he provides access to quality dental care for communities in the Southern Province.',
      verificationStatus: 'VERIFIED',
    },
  });

  console.log('✅ Dentists created');

  // ─── 4. TREATMENTS ────────────────────────────────────────────────────────────
  const treatmentFilling = await prisma.treatment.upsert({
    where: { slug: 'dental-filling' },
    update: {},
    create: {
      name: 'Dental Filling',
      slug: 'dental-filling',
      description:
        'A dental filling is used to restore a tooth damaged by decay. The dentist removes the decayed material, cleans the area, and fills it with a suitable material such as composite resin or amalgam.',
      purpose: 'To repair a cavity and restore the tooth to its normal shape and function.',
      benefits:
        'Stops the spread of decay. Restores the tooth structure. Preserves the natural tooth. Quick procedure with immediate results.',
      limitations:
        'Only suitable for small to medium cavities. The tooth may be sensitive after the procedure. Fillings may need replacement over time.',
      toothPreservationPotential: true,
      published: true,
    },
  });

  const treatmentRootCanal = await prisma.treatment.upsert({
    where: { slug: 'root-canal-treatment' },
    update: {},
    create: {
      name: 'Root Canal Treatment',
      slug: 'root-canal-treatment',
      description:
        'Root canal treatment (endodontic therapy) removes infected or damaged pulp from inside the tooth, cleans and shapes the root canals, and seals the tooth to prevent further infection.',
      purpose:
        'To save a severely infected or damaged tooth that would otherwise need to be extracted.',
      benefits:
        'Eliminates tooth pain caused by infection. Preserves the natural tooth. Prevents the spread of infection to surrounding teeth and bone. Restores normal biting and chewing.',
      limitations:
        'Requires one or more appointments. The treated tooth may become brittle over time and usually needs a crown. Not suitable if the tooth is too severely damaged.',
      toothPreservationPotential: true,
      published: true,
    },
  });

  const treatmentCrown = await prisma.treatment.upsert({
    where: { slug: 'dental-crown' },
    update: {},
    create: {
      name: 'Dental Crown',
      slug: 'dental-crown',
      description:
        'A dental crown is a cap placed over a damaged tooth to restore its shape, size, strength, and appearance. Crowns can be made from porcelain, ceramic, metal, or a combination.',
      purpose:
        'To protect and restore a tooth that is cracked, broken, severely decayed, or weakened after root canal treatment.',
      benefits:
        'Restores tooth function and appearance. Protects the remaining tooth structure. Can last many years with proper care. Covers discoloured or misshapen teeth.',
      limitations:
        'Requires removal of some healthy tooth structure. More expensive than fillings. May require two appointments. The tooth underneath can still decay if oral hygiene is poor.',
      toothPreservationPotential: true,
      published: true,
    },
  });

  const treatmentBridge = await prisma.treatment.upsert({
    where: { slug: 'dental-bridge' },
    update: {},
    create: {
      name: 'Dental Bridge',
      slug: 'dental-bridge',
      description:
        'A dental bridge is a fixed restoration that replaces one or more missing teeth by anchoring an artificial tooth (pontic) to the adjacent natural teeth or implants.',
      purpose: 'To replace a missing tooth and restore normal chewing, speech, and smile appearance.',
      benefits:
        'Restores the ability to chew and speak properly. Prevents remaining teeth from shifting. Maintains the shape of the face. More affordable than implants.',
      limitations:
        'Requires shaping of healthy adjacent teeth. Does not prevent bone loss in the jaw. May need replacement after 10–15 years.',
      toothPreservationPotential: false,
      published: true,
    },
  });

  const treatmentPerio = await prisma.treatment.upsert({
    where: { slug: 'periodontal-treatment' },
    update: {},
    create: {
      name: 'Periodontal Treatment',
      slug: 'periodontal-treatment',
      description:
        'Periodontal treatment addresses diseases of the gums and supporting structures of the teeth. It ranges from professional deep cleaning (scaling and root planing) to surgical interventions.',
      purpose:
        'To treat gum disease and prevent tooth loss caused by damage to the gums and bone supporting the teeth.',
      benefits:
        'Stops the progression of gum disease. Reduces gum inflammation and bleeding. Preserves the natural teeth. Improves overall oral health.',
      limitations:
        'Advanced periodontal disease may require surgery. Requires consistent follow-up and excellent home care. Results depend on patient compliance.',
      toothPreservationPotential: true,
      published: true,
    },
  });

  const treatmentExtraction = await prisma.treatment.upsert({
    where: { slug: 'tooth-extraction' },
    update: {},
    create: {
      name: 'Tooth Extraction',
      slug: 'tooth-extraction',
      description:
        'Tooth extraction is the removal of a tooth from its socket in the bone. It is considered when a tooth is too severely damaged to be saved by other treatments.',
      purpose:
        'To remove a tooth that is beyond repair, severely infected, impacted, or causing crowding.',
      benefits:
        'Eliminates pain from a severely damaged or infected tooth. Prevents the spread of infection. Required before some orthodontic treatments.',
      limitations:
        'Results in permanent loss of the natural tooth. The gap left can cause adjacent teeth to shift. Bone loss may occur in the extraction site over time. Replacement options such as implants or bridges may be needed.',
      toothPreservationPotential: false,
      published: true,
    },
  });

  console.log('✅ Treatments created');

  // ─── 5. CLINIC SERVICES ───────────────────────────────────────────────────────
  // Clinic 1 — Kigali Dental Clinic
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic1.id, treatmentId: treatmentFilling.id } },
    update: {},
    create: { clinicId: clinic1.id, treatmentId: treatmentFilling.id, estimatedPriceRwf: 15000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic1.id, treatmentId: treatmentRootCanal.id } },
    update: {},
    create: { clinicId: clinic1.id, treatmentId: treatmentRootCanal.id, estimatedPriceRwf: 80000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic1.id, treatmentId: treatmentCrown.id } },
    update: {},
    create: { clinicId: clinic1.id, treatmentId: treatmentCrown.id, estimatedPriceRwf: 120000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic1.id, treatmentId: treatmentBridge.id } },
    update: {},
    create: { clinicId: clinic1.id, treatmentId: treatmentBridge.id, estimatedPriceRwf: 200000, availability: true },
  });

  // Clinic 2 — Muhima Smile Center
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic2.id, treatmentId: treatmentFilling.id } },
    update: {},
    create: { clinicId: clinic2.id, treatmentId: treatmentFilling.id, estimatedPriceRwf: 12000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic2.id, treatmentId: treatmentPerio.id } },
    update: {},
    create: { clinicId: clinic2.id, treatmentId: treatmentPerio.id, estimatedPriceRwf: 50000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic2.id, treatmentId: treatmentRootCanal.id } },
    update: {},
    create: { clinicId: clinic2.id, treatmentId: treatmentRootCanal.id, estimatedPriceRwf: 75000, availability: true },
  });

  // Clinic 3 — Butare Dental Care
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic3.id, treatmentId: treatmentFilling.id } },
    update: {},
    create: { clinicId: clinic3.id, treatmentId: treatmentFilling.id, estimatedPriceRwf: 10000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic3.id, treatmentId: treatmentExtraction.id } },
    update: {},
    create: { clinicId: clinic3.id, treatmentId: treatmentExtraction.id, estimatedPriceRwf: 8000, availability: true },
  });
  await prisma.clinicService.upsert({
    where: { clinicId_treatmentId: { clinicId: clinic3.id, treatmentId: treatmentCrown.id } },
    update: {},
    create: { clinicId: clinic3.id, treatmentId: treatmentCrown.id, estimatedPriceRwf: 100000, availability: true },
  });

  console.log('✅ Clinic services created');

  // ─── 6. SECOND OPINION REQUESTS ───────────────────────────────────────────────
  await prisma.secondOpinionRequest.create({
    data: {
      patientId: patient1.id,
      dentistId: dentist1.id,
      description:
        'I visited a local clinic and was told I need to have my upper left molar extracted. The tooth has been painful for two weeks. I am wondering if there are any alternatives before I proceed with extraction.',
      previousRecommendation:
        'The dentist at the clinic recommended immediate extraction of tooth #26 due to severe decay.',
      status: 'PENDING',
    },
  });

  await prisma.secondOpinionRequest.create({
    data: {
      patientId: patient2.id,
      dentistId: dentist2.id,
      description:
        'My gums have been bleeding for about a month. I was told I need deep cleaning but I am not sure if this is the right treatment or if I need something more serious.',
      previousRecommendation:
        'Scaling and root planing (deep cleaning) for all four quadrants was recommended.',
      status: 'IN_REVIEW',
    },
  });

  console.log('✅ Second opinion requests created');

  // ─── 7. EDUCATION RESOURCES ───────────────────────────────────────────────────
  await prisma.educationResource.createMany({
    skipDuplicates: true,
    data: [
      {
        title: 'Why You Should Try to Save Your Natural Tooth',
        content: `Your natural teeth are designed to last a lifetime. When a tooth is lost, the bone that supported it begins to shrink over time. This can affect your ability to chew, change the shape of your face, and cause neighbouring teeth to shift.

Before agreeing to an extraction, ask your dentist whether a filling, root canal treatment, or crown could save the tooth. These treatments can often restore a tooth to full function.

A saved natural tooth is almost always better than an artificial replacement. Modern dental treatments make it possible to preserve teeth that would have been extracted in the past.

Always consult a qualified dental professional to understand your options before making a decision.`,
        language: 'ENGLISH',
        category: 'Tooth Preservation',
        published: true,
        authorId: admin.id,
      },
      {
        title: 'How to Prevent Tooth Decay',
        content: `Tooth decay is one of the most common health problems in Rwanda and around the world. It is caused by bacteria in the mouth that feed on sugar and produce acid, which slowly destroys the tooth.

You can prevent tooth decay by:
- Brushing your teeth twice a day with fluoride toothpaste
- Reducing your intake of sugary foods and drinks
- Visiting a dentist regularly for check-ups and professional cleaning
- Drinking clean, fluoridated water where available

Early decay can often be treated with a simple filling. If left untreated, it can progress to the point where the tooth may need a root canal or extraction.

Do not wait until you have pain. Visit a dentist early.`,
        language: 'ENGLISH',
        category: 'Prevention',
        published: true,
        authorId: admin.id,
      },
      {
        title: 'Ibimenyetso by\'Indwara z\'Amenyo n\'Uburyo bwo Kuzirinda',
        content: `Indwara z\'amenyo ni imwe mu bibazo by\'ubuzima bikunze kugaragara mu Rwanda. Zishobora guterwa n\'ibishyimbo bishyirwa mu kanwa, ubudacara, cyangwa indwara nk\'umucukuro.

Ibimenyetso bigaragaza ko ufite ikibazo cy\'amenyo:
- Ububabare bw\'izino
- Amenyo arinda
- Amenyo agaragara yera cyangwa yijimye
- Uburibwe bw\'amenyo iyo ufashe ibishyimbo bishyimye cyangwa bikonje

Niba ugaragaza kimwe muri ibyo bimenyetso, shaka inzobere mu buvuzi bw\'amenyo vuba.

Kuvura indwara y\'amenyo hakiri kare birinda kwamburwa izino.`,
        language: 'KINYARWANDA',
        category: 'Prevention',
        published: true,
        authorId: admin.id,
      },
      {
        title: 'Understanding Root Canal Treatment',
        content: `Root canal treatment has a reputation for being painful, but modern techniques make it no more uncomfortable than getting a filling. The procedure actually relieves the severe pain caused by an infected tooth.

What happens during root canal treatment:
1. The dentist numbs the area with local anaesthetic
2. A small opening is made in the tooth
3. The infected pulp (nerve and blood vessels) is carefully removed
4. The canals are cleaned, shaped, and disinfected
5. The tooth is sealed with a filling material
6. A crown is usually placed to protect the tooth

After root canal treatment, the tooth can function normally for many years. Most patients report that the procedure was far less uncomfortable than they expected.

If you have been told you need a root canal, do not delay. An infected tooth can become a serious health problem if left untreated.`,
        language: 'ENGLISH',
        category: 'Tooth Preservation',
        published: true,
        authorId: admin.id,
      },
      {
        title: 'When to Seek Urgent Dental Care',
        content: `Some dental problems require urgent attention. Do not wait for a scheduled appointment if you experience any of the following:

- Severe toothache that does not go away
- Swelling of the face, jaw, or neck
- Difficulty swallowing or breathing
- A tooth that has been knocked out
- Uncontrolled bleeding in the mouth
- Signs of abscess: swelling, fever, bad taste in the mouth

A dental abscess is a serious infection that can spread to the jaw, neck, and even the brain if not treated promptly. If you have swelling and fever along with tooth pain, seek care immediately.

In Rwanda, emergency dental care is available at referral hospitals and some private clinics. Use the SaveMyTeeth Rwanda platform to find a clinic near you.`,
        language: 'ENGLISH',
        category: 'Oral Health Awareness',
        published: true,
        authorId: admin.id,
      },
    ],
  });

  console.log('✅ Education resources created');
  console.log('');
  console.log('🎉 Database seeded successfully!');
  console.log('');
  console.log('─────────────────────────────────────────');
  console.log('  Test accounts (all use password: password123)');
  console.log('─────────────────────────────────────────');
  console.log('  ADMIN   → admin@savemyteeth.rw');
  console.log('  CLINIC  → kigali.dental@savemyteeth.rw');
  console.log('  CLINIC  → muhima.smile@savemyteeth.rw');
  console.log('  CLINIC  → butare.dental@savemyteeth.rw');
  console.log('  DENTIST → dr.mugisha@savemyteeth.rw');
  console.log('  DENTIST → dr.uwimana@savemyteeth.rw');
  console.log('  DENTIST → dr.habimana@savemyteeth.rw');
  console.log('  PATIENT → patient.one@savemyteeth.rw');
  console.log('  PATIENT → patient.two@savemyteeth.rw');
  console.log('─────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
