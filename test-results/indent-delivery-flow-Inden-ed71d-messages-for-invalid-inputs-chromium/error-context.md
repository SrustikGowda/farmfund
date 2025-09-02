# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - heading "Farm Fund" [level=1] [ref=e7]
      - paragraph [ref=e8]: Sign in to your account
    - generic [ref=e9]:
      - heading "Sign In" [level=3] [ref=e11]
      - generic [ref=e13]:
        - generic [ref=e14]:
          - generic [ref=e15]: Email
          - textbox "Email" [ref=e16]
        - generic [ref=e17]:
          - generic [ref=e18]: Password
          - textbox "Password" [ref=e19]
        - button "Sign In" [ref=e20] [cursor=pointer]
        - link "Forgot your password?" [ref=e22] [cursor=pointer]:
          - /url: /forgot-password
  - region "Notifications (F8)":
    - list
  - alert [ref=e23]
```