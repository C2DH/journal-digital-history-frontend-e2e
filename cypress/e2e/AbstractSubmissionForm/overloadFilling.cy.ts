import {
  fillAbstractSubmissionForm,
  interceptCallForPapers,
  interceptCheckGithubIdCall,
} from "../../support/actions/abstractSubmissionForm";
import {
  abstractExample26Authors,
  abstractExampleElevenAuthors,
  abstractFromBackEndExample26Authors,
  abstractFromBackEndExampleElevenAuthors,
} from "../../support/fixtures/data";
import {
  getAddItemButton,
  // bypassAltchaCaptcha,
  getElement,
  getSubmitButton,
} from "../../support/selectors/abstractSubmissionForm";
import { getCookieRefuseButton } from "../../support/selectors/main";

describe("[AbstractSubmissionForm] Overload Filling", () => {
  beforeEach(() => {
    interceptCheckGithubIdCall(abstractExampleElevenAuthors);
    interceptCallForPapers();

    cy.visit("/en/submit");

    cy.wait("@getCallforPaper");
    cy.wait(1000);
    getCookieRefuseButton().click();
  });

  it("should fill the form with more than 10 contributors/authors", () => {
    cy.intercept("POST", "/api/abstracts/submit", {
      statusCode: 201,
      body: abstractFromBackEndExampleElevenAuthors,
    }).as("submitForm");

    fillAbstractSubmissionForm(abstractExampleElevenAuthors);
    cy.wait("@checkGithubId");

    // For localhost testing
    // bypassAltchaCaptcha();
    getSubmitButton().click();
    cy.wait("@submitForm");

    getElement("side-menu").should("be.visible");
    getElement("header").contains("Congratulations").should("be.visible");
    getElement("summary-button-group").should("be.visible");
    getElement("title")
      .contains(abstractExampleElevenAuthors.title)
      .should("be.visible");
    getElement("abstract")
      .contains(abstractExampleElevenAuthors.abstract)
      .should("be.visible");
    getElement("call-for-papers")
      .contains("Open submission")
      .should("be.visible");

    abstractExampleElevenAuthors.authors.forEach((author) => {
      Object.values(author).forEach((value) => {
        if (typeof value === "string") {
          getElement("authors").contains(value).should("be.visible");
        }
      });
    });

    abstractExampleElevenAuthors.datasets.forEach((dataset) => {
      Object.values(dataset).forEach((value) => {
        getElement("datasets").contains(value).should("be.visible");
      });
    });
    getElement("repository")
      .contains(abstractExampleElevenAuthors.languagePreference)
      .should("be.visible");
  });

  it("should not be able to create more than 25 contributors/authors", () => {
    cy.intercept("POST", "/api/abstracts/submit", {
      statusCode: 201,
      body: abstractFromBackEndExample26Authors,
    }).as("submitForm");

    fillAbstractSubmissionForm(abstractExample26Authors);
    cy.wait("@checkGithubId");

    getAddItemButton("authors").should("not.exist");
  });
});
