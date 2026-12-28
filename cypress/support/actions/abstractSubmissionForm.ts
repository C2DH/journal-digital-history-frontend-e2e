import { callForPaperOpenExample } from "../fixtures/data";
import { Abstract } from "../interfaces/abstractSubmissionForm";
import {
  getAddItemButton,
  getCheckbox,
  getCheckboxById,
  getInput,
  getSelect,
  getTextArea,
  getTextAreaById,
} from "../selectors/abstractSubmissionForm";

export const interceptCheckGithubIdCall = (data: Abstract) => {
  data.authors.forEach((author) => {
    cy.intercept("GET", `/api/check-github-id/${author.githubId}`, {
      statusCode: 200,
    }).as(`checkGithubId`);
  });
};

export const interceptCallForPapers = () => {
  cy.intercept("GET", "/api/callforpaper/open", {
    statusCode: 200,
    body: callForPaperOpenExample,
  }).as("getCallforPaper");
};

export const fillAbstractSubmissionForm = (abstract: Abstract) => {
  getSelect("callForPapers").click();
  getSelect(`callForPapers-${abstract.callForPapers}`).click();

  getTextArea("title").type(abstract.title);
  getTextArea("abstract").type(abstract.abstract);

  abstract.authors.forEach((author, index) => {
    if (author.primaryContact) {
      getCheckboxById("authors", "primaryContact", index).check();
    }
    getInput("authors", "firstname", index).type(author.firstname);
    getInput("authors", "lastname", index).type(author.lastname);
    getInput("authors", "affiliation", index).type(author.affiliation);
    getInput("authors", "email", index).type(author.email);
    if (author.primaryContact) {
      getInput("authors", "confirmEmail", index).type(author.email);
    }
    getInput("authors", "orcidUrl", index).type(author.orcidUrl);
    getInput("authors", "githubId", index).type(author.githubId);
    getInput("authors", "blueskyId", index).type(author.blueskyId);
    getInput("authors", "facebookId", index).type(author.facebookId);
    getInput("authors", "linkedinId", index).type(author.linkedinId);
    if (index < abstract.authors.length - 1) {
      getAddItemButton("authors").click();
    }
  });

  getSelect("languagePreference").select(abstract.languagePreference);

  getAddItemButton("datasets").click();
  abstract.datasets.forEach((dataset, index) => {
    getInput("datasets", "link", index).type(dataset.link);
    getTextAreaById("datasets", "description", index).type(dataset.description);
  });

  getCheckbox("termsAccepted").check();
};
