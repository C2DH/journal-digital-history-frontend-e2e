import {
  fillAbstractSubmissionForm,
  interceptCallForPapers,
  interceptCheckGithubIdCall,
} from "../../support/actions/abstractSubmissionForm";
import {
  abstractFromBackEndWithElevenAuthorsExample,
  abstractWithElevenAuthorsExample,
} from "../../support/fixtures/data";
import {
  getElement,
  getSubmitButton,
} from "../../support/selectors/abstractSubmissionForm";
import { getCookieRefuseButton } from "../../support/selectors/main";

// import { bypassAltchaCaptcha } from "../../support/selectors/abstractSubmissionForm";

describe("[AbstractSubmissionForm] Overload Filling", () => {
  beforeEach(() => {
    interceptCheckGithubIdCall(abstractWithElevenAuthorsExample);
    interceptCallForPapers();

    cy.visit("/en/submit");

    cy.wait("@getCallforPaper");
    cy.wait(1000);
    getCookieRefuseButton().click();
  });

  it("should fill the form with more than 10 contributors/authors", () => {
    cy.intercept("POST", "/api/abstracts/submit", {
      statusCode: 201,
      body: abstractFromBackEndWithElevenAuthorsExample,
    }).as("submitForm");

    fillAbstractSubmissionForm(abstractWithElevenAuthorsExample);
    cy.wait("@checkGithubId");

    // For localhost testing
    // bypassAltchaCaptcha();
    getSubmitButton().click();
    cy.wait("@submitForm");

    getElement("side-menu").should("be.visible");
    getElement("header").contains("Congratulations").should("be.visible");
    getElement("summary-button-group").should("be.visible");
    getElement("title")
      .contains(abstractWithElevenAuthorsExample.title)
      .should("be.visible");
    getElement("abstract")
      .contains(abstractWithElevenAuthorsExample.abstract)
      .should("be.visible");
    getElement("call-for-papers")
      .contains("Open submission")
      .should("be.visible");

    abstractWithElevenAuthorsExample.authors.forEach((author) => {
      Object.values(author).forEach((value) => {
        if (typeof value === "string") {
          getElement("authors").contains(value).should("be.visible");
        }
      });
    });

    abstractWithElevenAuthorsExample.datasets.forEach((dataset) => {
      Object.values(dataset).forEach((value) => {
        getElement("datasets").contains(value).should("be.visible");
      });
    });
    getElement("repository")
      .contains(abstractWithElevenAuthorsExample.languagePreference)
      .should("be.visible");
  });
});
