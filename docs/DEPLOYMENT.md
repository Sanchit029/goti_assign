# Deployment Guide

This guide will walk you through deploying your chatbot application to Netlify.

## Prerequisites

- Completed backend setup (Nhost, Hasura, n8n)
- GitHub account
- Netlify account

## Step 1: Prepare for Deployment

### 1.1 Update Environment Variables

Make sure your `.env` file has the correct production values:

```env
VITE_NHOST_SUBDOMAIN=your-production-subdomain
VITE_NHOST_REGION=your-production-region
```

### 1.2 Test Local Build

```bash
npm run build
npm run preview
```

Verify everything works correctly in the preview.

## Step 2: Repository Setup

### 2.1 Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: Chatbot application"
```

### 2.2 Create GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Follow the instructions to push your local repository:

```bash
git remote add origin https://github.com/yourusername/chatbot-app.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Netlify

### 3.1 Connect to Netlify

1. Go to [Netlify](https://netlify.com)
2. Click "New site from Git"
3. Connect your GitHub account
4. Select your chatbot repository

### 3.2 Configure Build Settings

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Node version**: `18`

### 3.3 Set Environment Variables

In your Netlify site settings, go to "Environment variables" and add:

- `VITE_NHOST_SUBDOMAIN`: Your Nhost subdomain
- `VITE_NHOST_REGION`: Your Nhost region

### 3.4 Deploy

Click "Deploy site". Netlify will:
1. Clone your repository
2. Install dependencies
3. Build your application
4. Deploy to a generated URL

## Step 4: Configure Custom Domain (Optional)

### 4.1 Add Custom Domain

1. In Netlify, go to "Domain management"
2. Click "Add custom domain"
3. Enter your domain name

### 4.2 Set up DNS

Update your domain's DNS settings to point to Netlify:
- Add a CNAME record pointing to your Netlify subdomain

### 4.3 Enable HTTPS

Netlify will automatically provision an SSL certificate for your custom domain.

## Step 5: Update Nhost Settings

### 5.1 Update Allowed Origins

In your Nhost dashboard:
1. Go to "Settings" > "Allowed Origins"
2. Add your Netlify URL (e.g., `https://your-app.netlify.app`)
3. If using a custom domain, add that too

### 5.2 Update CORS Settings

Ensure your production domain is allowed in Hasura CORS settings.

## Step 6: Test Production Deployment

### 6.1 Functionality Testing

Test all major features:
- [ ] User registration
- [ ] User login
- [ ] Creating chats
- [ ] Sending messages
- [ ] Receiving bot responses
- [ ] Real-time message updates

### 6.2 Performance Testing

- [ ] Page load times
- [ ] GraphQL query performance
- [ ] Mobile responsiveness

## Step 7: Monitoring and Maintenance

### 7.1 Set up Monitoring

- Monitor Netlify deploy logs
- Check Hasura Console for query performance
- Monitor n8n workflow execution

### 7.2 Continuous Deployment

Your site will automatically redeploy when you push changes to your main branch.

### 7.3 Backup Strategy

- Regular database backups via Nhost
- Keep n8n workflow exports
- Version control for all code changes

## Troubleshooting Deployment Issues

### Build Failures

**Issue**: Build fails during npm install
**Solution**: Check package.json dependencies and use `--legacy-peer-deps` if needed

**Issue**: TypeScript compilation errors
**Solution**: Fix type errors or add `// @ts-ignore` for temporary workarounds

### Runtime Errors

**Issue**: White screen after deployment
**Solution**: Check browser console and ensure all environment variables are set

**Issue**: Authentication not working
**Solution**: Verify Nhost allowed origins include your production URL

**Issue**: GraphQL errors
**Solution**: Check Hasura endpoint accessibility and permissions

### Performance Issues

**Issue**: Slow initial load
**Solution**: 
- Implement code splitting
- Optimize bundle size
- Use React.lazy for route components

**Issue**: Slow GraphQL queries
**Solution**:
- Add proper database indexes
- Optimize query structure
- Implement query caching

## Deployment Checklist

### Pre-deployment
- [ ] All features tested locally
- [ ] Environment variables configured
- [ ] Build process successful
- [ ] TypeScript compilation clean

### Backend Services
- [ ] Nhost project configured for production
- [ ] Hasura permissions properly set
- [ ] n8n workflow deployed and tested
- [ ] OpenRouter API key configured
- [ ] Database schema deployed

### Deployment
- [ ] Repository pushed to GitHub
- [ ] Netlify site created and connected
- [ ] Build settings configured
- [ ] Environment variables set in Netlify
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active

### Post-deployment
- [ ] All functionality tested on production
- [ ] Performance metrics acceptable
- [ ] Error monitoring set up
- [ ] Backup strategy in place

## Useful Commands

```bash
# Local development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Netlify CLI (optional)
npm install -g netlify-cli
netlify deploy --prod
```

## Support

If you encounter any issues during deployment:

1. Check Netlify deploy logs
2. Verify all environment variables
3. Test backend services independently
4. Review the troubleshooting section above

Remember to keep your API keys and secrets secure and never commit them to your repository!
