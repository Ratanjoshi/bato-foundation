"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert("donation_whys", [
      {
        tag: "For students",
        title: "Learning Kits",
        desc: "Robotics and coding kits reach students who have never touched them before. Hands-on building turns abstract ideas into something children can see, test and fix for themselves.",
        points: JSON.stringify([
          "Robotics and coding kits",
          "Hands-on, project-based learning",
          "Designed for first-time learners",
        ]),
        image: null,
        alt: "Students building a robotics kit together",
        isPublished: true,
        order: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        tag: "For educators",
        title: "Teacher Training",
        desc: "Teachers are at the heart of meaningful education. We help educators build the confidence and practical skills needed to bring technology-based learning into their classrooms.",
        points: JSON.stringify([
          "Practical technology training",
          "Classroom-ready teaching resources",
          "Continuous learning and support",
        ]),
        image: null,
        alt: "Educators participating in a teacher training session",
        isPublished: true,
        order: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        tag: "For communities",
        title: "Technology Access",
        desc: "We work to make technology and digital learning more accessible to underserved communities, creating opportunities for children to explore, learn and build their future.",
        points: JSON.stringify([
          "Access to digital learning resources",
          "Technology opportunities in underserved areas",
          "Stronger, connected communities",
        ]),
        image: null,
        alt: "Children learning and exploring technology together",
        isPublished: true,
        order: 3,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("donation_whys", {
      tag: {
        [Sequelize.Op.in]: ["For students", "For educators", "For communities"],
      },
    });
  },
};
