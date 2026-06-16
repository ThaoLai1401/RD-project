import { Page, expect } from '@playwright/test';
import { ProjectPageObjects } from './pageObjects';

export class CommonFunctions {
  readonly page: Page;
  readonly objects: ProjectPageObjects;

  constructor(page: Page) {
    this.page = page;
    this.objects = new ProjectPageObjects(page);
  }

  // === LOGIN FUNCTIONS ===
  // Two login functions serve different purposes:
  // 1. login(): Complete login flow - submits credentials AND waits for dashboard to load.
  //    Use this for normal login scenarios where you need a fully ready dashboard.
  //    Example: Dashboard tests, Login_1 (successful login flow)
  // 2. attemptLogin(): Flexible login attempt - ONLY submits credentials, no dashboard wait.
  //    Use this when you need to handle custom flows or verify error/onboarding states.
  //    Examples: Login_2 (error validation), Login_3 (access denied), Login_5 (custom onboarding)

  // Complete login with dashboard ready state.
  // Use this for standard login scenarios.
  async login(host: string, userName: string, password: string) {
    await this.attemptLogin(host, userName, password);
    await this.objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
  }

  // Open RD host and reach the Okta Sign In form.
  async openOktaSignIn(host: string) {
    await this.page.goto(host);
    await expect(this.objects.btnLoginWithOkta).toBeVisible({ timeout: 180000 });
    // Retry click + wait for Okta heading to handle flaky Okta redirect.
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await this.objects.btnLoginWithOkta.click();
      try {
        await expect(this.objects.oktaSignInHeading).toBeVisible({ timeout: 30000 });
        return;
      } catch (err) {
        if (attempt === maxAttempts) throw err;
        // Okta redirect may have stalled; reload and retry.
        await this.page.goto(host);
        await expect(this.objects.btnLoginWithOkta).toBeVisible({ timeout: 180000 });
      }
    }
  }

  // Input username on Okta form.
  async submitIdentifier(userName: string) {
    await this.objects.inputIdentifier.waitFor({ state: 'visible' });
    await this.objects.inputIdentifier.fill(userName);
    await this.objects.btnOktaNext.click();
  }

  // Input password and submit sign in on Okta form.
  async submitPasswordAndSignIn(password: string) {
    await this.objects.inputPassword.waitFor({ state: 'visible' });
    await this.objects.inputPassword.fill(password);
    await this.objects.btnSignIn.click();
  }

  // Flexible login attempt without dashboard wait.
  // Only submits Okta credentials - caller controls what happens next.
  // Use this for custom flows that need to:
  // - Validate error messages (empty fields, wrong credentials, access denied)
  // - Test onboarding/tooltip flows
  // - Continue with additional steps after login
  async attemptLogin(host: string, userName: string, password: string) {
    await this.openOktaSignIn(host);
    await this.submitIdentifier(userName);
    await this.submitPasswordAndSignIn(password);
  }

  async logout() {
    await this.objects.btnSettings.waitFor({ state: 'visible', timeout: 30000 });
    await this.objects.btnSettings.click();
    await this.objects.btnLogout.click();
    await expect(this.page).toHaveTitle(/Relationship Design \(RD\)/);
  }

  // Dashboard
  async openProjectActions() {
    const projectEllipsisDropdown = this.objects.projectItem.first().locator('.v-popper--theme-dropdown').first();
    await projectEllipsisDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await projectEllipsisDropdown.click();
  }

  async deleteFirstProject() {
    await this.openProjectActions();
    await this.objects.btnDeleteProject.click();
    await this.objects.deleteProjectPopup.waitFor({ state: 'visible', timeout: 5000 });
    await this.objects.btnConfirmDelete.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnTheEllipsisAtTheEndOfAProject() {
    await this.openProjectActions();
    // Log: Click on the Ellipsis at the end of a project
    await this.objects.btnEditProject.waitFor({ state: 'visible', timeout: 10000 });
  }

  async clickEditProject() {
    await this.clickOnTheEllipsisAtTheEndOfAProject();
    await this.objects.btnEditProject.click();
    await expect(this.objects.editProjectTitle).toBeVisible({ timeout: 10000 });
    await this.objects.fileInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async clickManageTeamMembers() {
    await this.clickOnTheEllipsisAtTheEndOfAProject();
    await this.objects.btnManageTeamMember.click();
    await expect(this.objects.manageTeamMembersTitle).toBeVisible({ timeout: 10000 });
    await this.objects.fileInput.waitFor({ state: 'visible', timeout: 10000 });
  }

  async clickSaveButton() {
    await this.objects.btnSave.click();
  }

  async editProjectName(newProjectName: string) {
    await this.objects.txtProjectName.fill(newProjectName);
  }

  async verifyEditProjectName(newProjectName: string) {
    await this.objects.btnSave.waitFor({ state: 'hidden' });
    await expect(this.page.locator(`text=${newProjectName}`)).toBeVisible();
    await this.page.waitForTimeout(5000);
  }

  async verifyProjectNameExists(newProjectName: string) {
    await expect(this.page.locator(`text=${newProjectName}`)).toBeVisible();
    await this.page.waitForTimeout(5000);
  }

  // Open Edit Project popup on the FIRST project of the current dashboard,
  // append (or replace) an ISO-timestamp suffix to make the name unique, save, and verify.
  // Caller must already be on the dashboard. Returns the updated project name.
  async editFirstProjectNameWithTimestamp(): Promise<string> {
    await this.openProjectActions();
    await this.objects.btnEditProject.first().waitFor({ state: 'visible', timeout: 10000 });
    await this.objects.btnEditProject.first().click();

    const isoDate = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    const currentProjectName = (await this.objects.txtProjectName.inputValue()).trim();
    const baseProjectName = currentProjectName.replace(/\s\+\s\(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z\)$/, '');
    const updatedProjectName = `${baseProjectName} + (${isoDate})`;
    await this.objects.txtProjectName.fill(updatedProjectName);
    await this.objects.btnSave.click();
    await this.objects.btnSave.waitFor({ state: 'hidden', timeout: 20000 });
    await expect(this.page.getByText(updatedProjectName).first()).toBeVisible({ timeout: 20000 });
    return updatedProjectName;
  }

  // Create a new project via the Agent flow using the given prompt.
  // Covers: Create New Workspace -> Proposal Response visible -> fill prompt -> Enter
  //         -> Bring Me To Project -> Let Roll -> wait for chatbot data generated.
  async createProjectViaAgent(prompt: string) {
    await this.objects.btnCreateNewWorkspace.click();
    await this.objects.btnProposalResponse.waitFor({ state: 'visible' });
    await this.objects.txtAgent.fill(prompt);
    await this.objects.txtAgent.press('Enter');
    await this.page.waitForTimeout(3000);

    await this.objects.btnBringMeToProject.waitFor({ state: 'visible' });
    await this.objects.btnBringMeToProject.click();
    await this.page.waitForTimeout(3000);
    await this.objects.btnLetRoll.waitFor({ state: 'visible' });
    await this.objects.btnLetRoll.click();
    await this.objects.chatbotDataGenerated.first().waitFor({ state: 'visible', timeout: 240000 });
  }

  // Project
  // Fill email then click the matching name option in the dropdown (works for both <li> and <div> variants).
  async addTeamMember(email: string, displayName: string) {
    await this.objects.txtAddTeamMember.waitFor({ state: 'visible', timeout: 10000 });
    await this.objects.txtAddTeamMember.fill(email);
    await this.page.waitForTimeout(3000);
    await this.objects.teamMemberOption(displayName).click();
    await this.objects.btnSave.click();
    await expect(this.objects.manageTeamMembersTitle).toBeHidden({ timeout: 20000 });
  }

  // Mindset
  // Send the given "create new mindset" prompt followed by "up to you" in the Mindset chat,
  // waiting for the AI loading skeleton between sends. If confirmCreate is true, also send "ok"
  // to trigger the actual mindset creation (no skeleton wait after — caller should wait for
  // genNewMindsetLoading).
  async chatMindsetCreate(prompt: string, confirmCreate: boolean) {
    const aiLoadingSkeleton = this.page.locator('.skeleton').first();
    await this.objects.chatMindset.click();
    await this.objects.chatMindset.fill(prompt);
    await this.page.waitForTimeout(500);
    await this.objects.btnChatMindsetSend.click();
    await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
    await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });
    await this.objects.chatMindset.click();
    await this.objects.chatMindset.fill('up to you');
    await this.page.waitForTimeout(500);
    await this.objects.btnChatMindsetSend.click();
    await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
    await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });

    if (confirmCreate) {
      await this.objects.chatMindset.click();
      await this.objects.chatMindset.fill('ok');
      await this.page.waitForTimeout(500);
      await this.objects.btnChatMindsetSend.click();
    }
  }
}
